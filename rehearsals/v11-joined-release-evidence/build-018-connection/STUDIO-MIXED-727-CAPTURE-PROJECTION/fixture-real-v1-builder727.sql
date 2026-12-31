-- Exact read-only deployed function definitions, isolated fixture only.
create schema sb_v11_group_guard;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.release_source_version(p_type text, p_url text, p_mux text, p_duration numeric)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when nullif(btrim(p_type),'') is null or (nullif(btrim(p_url),'') is null and nullif(btrim(p_mux),'') is null) then null
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_type,p_url,p_mux,p_duration)::text,'UTF8')),'hex') end
$function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.bind_release_sources(p_owner uuid, p_titles jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select coalesce(jsonb_agg(t.item||jsonb_build_object('sourceVersion',sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)) order by t.ord),'[]'::jsonb)
 from jsonb_array_elements(p_titles) with ordinality t(item,ord)
 left join public.sb_movies m on m.id=(t.item->>'titleId')::uuid and m.owner_id=p_owner
$function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.private_video_eligible(p_owner uuid, p_video uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select exists(select 1 from public.sb_movies m where m.id=p_video and m.owner_id=p_owner and not(m.id=any(array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[])) and m.status='draft' and m.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))
  and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
  and m.duration_seconds>0 and m.duration_seconds<=86400 and char_length(m.title) between 1 and 240 and char_length(pg_catalog.btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
  and (m.v11_visibility_intent is null or m.v11_visibility_intent in ('private','public')));
$function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.private_video_refs(p_doc jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare pg jsonb;b jsonb;refs jsonb:='[]'::jsonb;re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_doc is null or not jsonb_path_exists(p_doc,'$.pages[*].blocks[*] ? (@.type == "draft-video")') then return refs;end if;
 if jsonb_typeof(p_doc) is distinct from 'object' or jsonb_typeof(p_doc->'pages') is distinct from 'array' or jsonb_array_length(p_doc->'pages')>12 or octet_length(p_doc::text)>180000 then raise exception 'Invalid private video page document' using errcode='22023';end if;
 for pg in select value from jsonb_array_elements(p_doc->'pages') loop
  if not jsonb_path_exists(pg,'$.blocks[*] ? (@.type == "draft-video")') then continue;end if;
  if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~re or jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>30 then raise exception 'Invalid private video page' using errcode='22023';end if;
  if (select count(*) from jsonb_array_elements(p_doc->'pages') x where x->>'id'=pg->>'id')<>1 then raise exception 'Duplicate page identity' using errcode='22023';end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' is distinct from 'draft-video' then continue;end if;
   if jsonb_typeof(b) is distinct from 'object' or (select count(*) from jsonb_object_keys(b))<>3 or coalesce(b->>'id','')!~re or coalesce(b->>'sourceId','')!~re then raise exception 'Invalid private video block' using errcode='22023';end if;
   if (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=b->>'id')<>1 or (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'type'='draft-video' and x->>'sourceId'=b->>'sourceId')<>1 then raise exception 'Duplicate private video block' using errcode='22023';end if;
   refs:=refs||jsonb_build_array(jsonb_build_object('pageId',pg->>'id','blockId',b->>'id','videoId',b->>'sourceId'));
  end loop;
 end loop;
 return refs;
end $function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.mixed_playlist_snapshot(p_owner uuid, p_draft uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare d record; parent record; label text; base uuid[]; entries jsonb; total integer; eligible integer;
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=p_draft and x.owner_id=p_owner;
 if not found then return null; end if;
 if d.legacy_playlist_id is null then
  if d.standalone_name is null or cardinality(d.base_ids)<>0 then return null;end if;
  label:=d.standalone_name;
 else
 select p.id,p.owner_id,p.name into parent from public.sb_playlists p where p.id=d.legacy_playlist_id and p.owner_id=p_owner and p.is_public=false;
 if not found or parent.name is null or char_length(parent.name) not between 1 and 200 or parent.name~'[[:cntrl:]]' or char_length(btrim(parent.name))=0 then return null; end if;
 select coalesce(array_agg(l.movie_id order by l.sort_order,l.movie_id),array[]::uuid[]) into base from (select l.movie_id,l.sort_order from public.sb_playlist_movies l where l.playlist_id=parent.id order by l.sort_order,l.movie_id limit 51) l;
 if base<>d.base_ids or cardinality(base)>50 then return null; end if;
 select count(*) into eligible from public.sb_movies m where m.id=any(base) and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired));
 if eligible<>cardinality(base) then return null; end if;
 label:=coalesce(d.copy_name,parent.name);
 end if;
 if coalesce(array_ndims(d.ordered_ids),1)<>1 or cardinality(d.ordered_ids)>50 or array_position(d.ordered_ids,null) is not null or cardinality(d.ordered_ids)<>(select count(distinct x) from unnest(d.ordered_ids) x) then return null; end if;
 select count(*),count(m.id),coalesce(jsonb_agg(jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by x.ord) filter(where m.id is not null),'[]'::jsonb) into total,eligible,entries
 from unnest(d.ordered_ids) with ordinality x(movie_id,ord) left join public.sb_movies m on m.id=x.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
 and char_length(m.title) between 1 and 240 and char_length(btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
 and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not ('__sb_v11_private_removed_v1'=any(m.tags)) and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'));
 if total<>eligible or total<>cardinality(d.ordered_ids) then return null; end if;
 return jsonb_build_object('name',label,'titles',entries);
end $function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.lock_direct_release_sources(p_owner uuid, p_doc jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v uuid;
begin
 for v in select distinct (x->>'videoId')::uuid from jsonb_array_elements(sb_v11_group_guard.private_video_refs(p_doc)) x order by 1 loop
  perform 1 from public.sb_movies m where m.id=v and m.owner_id=p_owner for share;
  if not found or not sb_v11_group_guard.private_video_eligible(p_owner,v) then return false;end if;
 end loop;
 return true;
end $function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.build_release_manifest(p_owner uuid, p_draft jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
 page jsonb; block jsonb; p_id uuid; b_id uuid; g_id uuid; group_kind text; label text;
 total int; eligible int; distinct_count int; playlist_public boolean; channel_official boolean; entries jsonb; manifest jsonb:='[]'::jsonb; mixed jsonb;
 uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null then return null; end if;
 if pg_catalog.jsonb_typeof(p_draft) is distinct from 'object' or pg_catalog.jsonb_typeof(p_draft->'pages') is distinct from 'array' or pg_catalog.jsonb_array_length(p_draft->'pages')>12 or pg_catalog.octet_length(p_draft::text)>180000 then return null; end if;
 if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 perform sb_v11_group_guard.private_video_refs(p_draft);
 for page in select value from pg_catalog.jsonb_array_elements(p_draft->'pages') loop
  if pg_catalog.jsonb_typeof(page) is distinct from 'object' then return null; end if;
  if not (page ? 'blocks') then continue; end if;
  if pg_catalog.jsonb_typeof(page->'blocks') is distinct from 'array' or pg_catalog.jsonb_array_length(page->'blocks')>100 then return null; end if;
  for block in select value from pg_catalog.jsonb_array_elements(page->'blocks') loop
   if pg_catalog.jsonb_typeof(block) is distinct from 'object' then return null; end if;
   if coalesce(block->>'type','') not in ('draft-channel','draft-collection','draft-playlist','draft-video','video','playlist','channel','collection') then continue; end if;
   if page->>'mode' is distinct from 'video' or coalesce(page->>'id','')!~*uuid_re or coalesce(block->>'id','')!~*uuid_re or coalesce(block->>'sourceId','')!~*uuid_re or (select count(*) from pg_catalog.jsonb_object_keys(block))<>3 then return null; end if;
   p_id:=(page->>'id')::uuid;b_id:=(block->>'id')::uuid;g_id:=(block->>'sourceId')::uuid;group_kind:=case when block->>'type' in ('video','playlist') then block->>'type' when block->>'type' in ('channel','collection') then 'existing-'||(block->>'type') else substring(block->>'type' from 7) end;
   if exists(select 1 from pg_catalog.jsonb_array_elements(manifest) x where x->>'pageId'=p_id::text and x->>'blockId'=b_id::text) then return null; end if;
   if block->>'type'='draft-playlist' then
    mixed:=sb_v11_group_guard.mixed_playlist_snapshot(p_owner,g_id);
    if mixed is null then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','private-playlist','name',mixed->>'name','groupAudience','private','titles',mixed->'titles'));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif block->>'type'='draft-video' then
    select m.title,pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',true,'audienceIntent',coalesce(m.v11_visibility_intent,'private'))) into label,entries
    from public.sb_movies m where m.id=g_id and m.owner_id=p_owner and sb_v11_group_guard.private_video_eligible(p_owner,m.id);
    if not found then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','private-video','name',label,'groupAudience','private','titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif group_kind='video' then
    select m.title,pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent)) into label,entries
    from public.sb_movies m where m.id=g_id and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired))
      and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0;
    if not found then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','video','name',label,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif group_kind='playlist' then
    select p.name,p.is_public into label,playlist_public from public.sb_playlists p where p.id=g_id and p.owner_id=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    select count(*),count(m.id),count(distinct l.movie_id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by l.sort_order,l.movie_id) filter(where m.id is not null),'[]'::jsonb)
     into total,eligible,distinct_count,entries
     from public.sb_playlist_movies l left join public.sb_movies m on m.id=l.movie_id and m.owner_id=p_owner and m.status='published' and not(m.id=any(retired))
       and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0
      where l.playlist_id=g_id;
    if total<>eligible or total<>distinct_count or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','playlist','name',label,'groupAudience',case when playlist_public then 'public' else 'private' end,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   end if;
   if group_kind='existing-channel' then
    select c.name,c.is_official into label,channel_official from public.sb_channels c where c.id=g_id and c.owner_id=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    -- Existing browse route selects only published channel links in created_at DESC, id ASC order.
    -- A foreign-owned, retired or invalid published link is not silently shortened.
    select count(*),count(*) filter(where m.owner_id=p_owner and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0),
     coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by m.created_at desc nulls last,m.id),'[]'::jsonb)
     into total,eligible,entries from public.sb_movies m where m.channel_id=g_id and m.status='published';
    if total<>eligible or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'official',channel_official,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   elsif group_kind='existing-collection' then
    select c.name into label from public.sb_collections c where c.id=g_id and c.created_by=p_owner;
    if not found or label is null or char_length(label) not between 1 and 200 or label~'[[:cntrl:]]' or char_length(pg_catalog.btrim(label))=0 then return null; end if;
    select count(*),count(m.id),count(distinct l.movie_id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',false,'audienceIntent',m.v11_visibility_intent) order by l.sort_order,l.movie_id) filter(where m.id is not null),'[]'::jsonb)
     into total,eligible,distinct_count,entries from public.sb_collection_movies l left join public.sb_movies m on m.id=l.movie_id and m.owner_id=p_owner and m.status='published'
      and not(m.id=any(retired)) and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]' and char_length(pg_catalog.btrim(m.title))>0 where l.collection_id=g_id;
    if total<>eligible or total<>distinct_count or total>200 then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'titles',entries));
    if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
    continue;
   end if;
   select g.name into label from public.sb_v11_creator_groups g where g.id=g_id and g.owner_id=p_owner and g.kind=group_kind;
   if not found or label is null or char_length(label) not between 1 and 80 or label~'[[:cntrl:]]' then return null; end if;
   -- All membership rows are retained or none: never silently shorten an ordered group.
   select count(*),count(m.id),coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('titleId',m.id,'title',m.title,'privateUpload',m.status='draft','audienceIntent',case when m.status='draft' then coalesce(m.v11_visibility_intent,'private') else m.v11_visibility_intent end) order by l.sort_order) filter(where m.id is not null),'[]'::jsonb)
   into total,eligible,entries
   from public.sb_v11_creator_group_titles l left join public.sb_movies m
     on m.id=l.movie_id and m.owner_id=p_owner and not(m.id=any(retired))
     and char_length(m.title) between 1 and 240 and m.title !~ '[[:cntrl:]]'
     and (m.status='published' or (m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))))
   where l.group_id=g_id and l.owner_id=p_owner;
   if total<>eligible or total>100 then return null; end if;
   manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind',group_kind,'name',label,'titles',entries));
   if pg_catalog.octet_length(manifest::text)>180000 then return null; end if;
  end loop;
 end loop;
 -- Bind exact stored source metadata, without exposing URLs or asserting asset identity.
 select coalesce(jsonb_agg(jsonb_set(g.item,'{titles}',sb_v11_group_guard.bind_release_sources(p_owner,g.item->'titles')) order by g.ord),'[]'::jsonb) into manifest
 from jsonb_array_elements(manifest) with ordinality g(item,ord);
 if pg_catalog.octet_length(manifest::text)>179970 then return null; end if;
 return pg_catalog.jsonb_build_object('version',1,'groups',manifest);
end;
$function$
;

CREATE OR REPLACE FUNCTION sb_v11_group_guard.release_manifest_key(p_manifest jsonb)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
 select case when pg_catalog.jsonb_array_length(p_manifest->'groups')=0 then 'legacy-empty'
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_manifest::text,'UTF8')),'hex') end;
$function$
;

do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='release_source_version') is distinct from 'ec5c6a79c4401c6fffacef90aa7ba9ab' then raise exception 'Deployed definition mismatch: release_source_version'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='bind_release_sources') is distinct from '0aaf5f24b4818a9f0390122dcd744b18' then raise exception 'Deployed definition mismatch: bind_release_sources'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='private_video_eligible') is distinct from 'ecc64a812fccd6c0bbdf60870c5a7503' then raise exception 'Deployed definition mismatch: private_video_eligible'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='private_video_refs') is distinct from '3a77c1ed9ecf2d6b8db5f2044567889c' then raise exception 'Deployed definition mismatch: private_video_refs'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='mixed_playlist_snapshot') is distinct from '1a1bf32adff14ccbfff40453ceb3af23' then raise exception 'Deployed definition mismatch: mixed_playlist_snapshot'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='lock_direct_release_sources') is distinct from '10eb4cd119df25a8b1fa50d77b867d0f' then raise exception 'Deployed definition mismatch: lock_direct_release_sources'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='build_release_manifest') is distinct from 'b46fc3fb1237bca3c468fac24c614f1b' then raise exception 'Deployed definition mismatch: build_release_manifest'; end if; end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='release_manifest_key') is distinct from '1a765efb86a1d8a96e82381c712bbf9b' then raise exception 'Deployed definition mismatch: release_manifest_key'; end if; end$$;
revoke all on schema sb_v11_group_guard from public,anon,authenticated,service_role;
revoke all on all functions in schema sb_v11_group_guard from public,anon,authenticated,service_role;
