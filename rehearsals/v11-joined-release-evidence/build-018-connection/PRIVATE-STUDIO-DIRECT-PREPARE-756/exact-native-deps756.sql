create schema sb_v11_group_guard;
alter table public.sb_profiles add column role text default 'admin',add column admin_level text default 'owner';
create function sb_v11_group_guard.private_video_eligible(p_owner uuid,p_video uuid)
returns boolean language sql stable security invoker set search_path='' as $$
 select exists(select 1 from public.sb_movies m where m.id=p_video and m.owner_id=p_owner and not(m.id=any(array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[])) and m.status='draft' and m.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))
  and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
  and m.duration_seconds>0 and m.duration_seconds<=86400 and char_length(m.title) between 1 and 240 and char_length(pg_catalog.btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
  and (m.v11_visibility_intent is null or m.v11_visibility_intent in ('private','public')));
$$;
revoke all on function sb_v11_group_guard.private_video_eligible(uuid,uuid) from public,anon,authenticated,service_role;

create function sb_v11_group_guard.private_video_refs(p_doc jsonb)
returns jsonb language plpgsql immutable security invoker set search_path='' as $$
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
end $$;
revoke all on function sb_v11_group_guard.private_video_refs(jsonb) from public,anon,authenticated,service_role;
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
end $function$;
create function sb_v11_group_guard.lock_direct_release_sources(p_owner uuid,p_doc jsonb)
returns boolean language plpgsql volatile security invoker set search_path='' as $$
declare v uuid;
begin
 for v in select distinct (x->>'videoId')::uuid from jsonb_array_elements(sb_v11_group_guard.private_video_refs(p_doc)) x order by 1 loop
  perform 1 from public.sb_movies m where m.id=v and m.owner_id=p_owner for share;
  if not found or not sb_v11_group_guard.private_video_eligible(p_owner,v) then return false;end if;
 end loop;
 return true;
end $$;
revoke all on function sb_v11_group_guard.lock_direct_release_sources(uuid,jsonb) from public,anon,authenticated,service_role;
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
$function$;
create function sb_v11_external_private.studio_mixed_rights_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();s jsonb;b jsonb;r jsonb;q jsonb;e jsonb;rows jsonb:='[]'::jsonb;entries jsonb;proof jsonb:='[]'::jsonb;stamp text;audience text;intent text;disposition text;status text:='current';n int:=0;pos int;m record;d record;rights text;requested text;source_version text;rights_proof jsonb;entry_proofs jsonb;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or (p_review_stamp is not null and p_review_stamp!~'^[a-f0-9]{64}$') or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid review' using errcode='22023';end if;
 -- Exact existing caller/site/session checks, owner locks 11 -> 23 and site-row sharing. No raw customer access.
 s:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if s is null or s->>'ok' is distinct from 'true' or jsonb_typeof(s->'bindings') is distinct from 'array' then raise exception 'Review unavailable' using errcode='42501';end if;
 if jsonb_array_length(s->'bindings')>32 then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','review-limit','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 for b in select value from jsonb_array_elements(s->'bindings') loop
  entries:='[]'::jsonb;entry_proofs:='[]'::jsonb;
  if b->>'designCurrent'='true' then
   r:=sb_v11_external_private.studio_mixed_binding('read',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  else r:=null;end if;
  if r is null or r->>'status' is distinct from 'bound' or r->'bindingRevision' is distinct from b->'bindingRevision' then
   status:='needs-review';
   rows:=rows||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','state','needs-review','entries',entries));
   proof:=proof||jsonb_build_array(jsonb_build_array(b,r));
   continue;
  end if;
  q:=sb_v11_external_private.studio_mixed_binding('queue',p_site,(b->>'pageId')::uuid,(b->>'blockId')::uuid,p_revision,r->>'siteStamp',(b->>'bindingRevision')::bigint,null,null,null,true);
  if q is null or q->>'ok' is distinct from 'true' or jsonb_typeof(q->'queue'->'entries') is distinct from 'array' then raise exception 'Review unavailable' using errcode='42501';end if;
  n:=n+jsonb_array_length(q->'queue'->'entries');
  if n>400 then
   return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','review-limit','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
  end if;
  pos:=0;
  for e in select value from jsonb_array_elements(q->'queue'->'entries') loop
   if e->>'kind'='external' then
    audience:='owner-only';disposition:='private-external-link';requested:='private';rights:='private-link-only';rights_proof:=null;
   elsif e->>'kind'='video' then
    -- Existing queue locks the precise movie row. Recheck owner and intent; public intent alone is never eligibility.
    select x.id,x.status,x.source_type,x.video_url,x.mux_playback_url,x.duration_seconds,x.tags,x.v11_visibility_intent into m from public.sb_movies x where x.id=(e->>'id')::uuid and x.owner_id=a for share;
    if not found then raise exception 'Review unavailable' using errcode='42501';end if;
    intent:=m.v11_visibility_intent;
    requested:=case when intent in ('private','public') then intent else 'unrecorded' end;
    rights:='not-eligible';rights_proof:=null;
    -- Same source digest and eligibility as the existing owner declaration. Never infer a licence or access.
    if m.status='draft' and m.source_type='mux' and '__sb_v11_owner_upload_v1'=any(m.tags)
      and not('__sb_v11_private_removed_v1'=any(m.tags))
      and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then
     source_version:=encode(sha256(convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex');
     select x.owner_id,x.source_version,x.revision,x.state,x.declaration_version into d from public.sb_v11_video_rights_declarations x where x.movie_id=m.id for share;
     if not found then rights:='not-recorded';rights_proof:=jsonb_build_array(source_version,null);
     else
      if d.owner_id<>a or d.declaration_version<>1 or d.state not in ('declared','withdrawn') then raise exception 'Review unavailable' using errcode='42501';end if;
      rights:=case when d.state='withdrawn' then 'withdrawn' when d.source_version=source_version then 'current-declaration' else 'source-changed' end;
      rights_proof:=jsonb_build_array(source_version,d.source_version,d.revision,d.state,d.declaration_version);
     end if;
    end if;
    audience:=case when e->>'privateUpload'='true' or intent='private' then 'owner-only' when intent='public' then 'public-intent' else 'unrecorded' end;
    disposition:=case audience when 'owner-only' then 'private-native' when 'public-intent' then 'separate-public-proof-required' else 'audience-unrecorded' end;
   else raise exception 'Review unavailable' using errcode='42501';end if;
   if e->>'title' is null or length(e->>'title') not between 1 and 240 or e->>'title'~'[[:cntrl:]]' then raise exception 'Review unavailable' using errcode='42501';end if;
   entries:=entries||jsonb_build_array(jsonb_build_object('position',pos,'kind',e->>'kind','title',e->>'title','audience',audience,'hold',disposition,'requestedVisibility',requested,'rightsState',rights));
   entry_proofs:=entry_proofs||jsonb_build_array(rights_proof);
   pos:=pos+1;
  end loop;
  rows:=rows||jsonb_build_array(jsonb_build_object('pageId',b->'pageId','blockId',b->'blockId','bindingRevision',b->'bindingRevision','state','current','entries',entries));
  -- Exact current typed source identity/revisions, order, placement generation and audience. Raw queue never returned.
  proof:=proof||jsonb_build_array(jsonb_build_array(b,r,q,entries,entry_proofs));
 end loop;
 if jsonb_array_length(rows)=0 then status:='empty';end if;
 stamp:=encode(sha256(convert_to(jsonb_build_array('sb725-owner-rights-review-v1',p_site,p_revision,s,proof)::text,'UTF8')),'hex');
 -- Existing review may be checked, never silently substitute current content on mismatch.
 if p_review_stamp is not null and p_review_stamp<>stamp then
  return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state','changed','reviewStamp',null,'placements','[]'::jsonb,'publishEnabled',false);
 end if;
 return jsonb_build_object('ok',true,'siteId',p_site,'siteRevision',p_revision,'state',status,'reviewStamp',stamp,'placements',rows,'publishEnabled',false);
end$$;
revoke all on function sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.studio_mixed_rights_review(uuid,bigint,text) to authenticated;
create function public.sb_v11_private_studio_mixed_rights_review(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp)$$;
revoke all on function public.sb_v11_private_studio_mixed_rights_review(uuid,bigint,text) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_studio_mixed_rights_review(uuid,bigint,text) to authenticated;

create function sb_v11_external_private.project_studio_mixed_capture(p_site uuid,p_revision bigint,p_review_stamp text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();review jsonb;again jsonb;site jsonb;site_summary jsonb;row jsonb;binding jsonb;queue jsonb;item jsonb;labels jsonb;label jsonb;refs jsonb;ref jsonb;placements jsonb:='[]'::jsonb;body jsonb;count_items int:=0;pos int;
begin
 if p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid mixed capture projection' using errcode='22023';end if;
 -- Existing authenticated-owner/session/site checks and exact 11->23->713 locks plus source/rights row locks.
 review:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if review is null or review->>'ok' is distinct from 'true' or review->>'state' is distinct from 'current' or review->>'reviewStamp' is distinct from p_review_stamp or review->'publishEnabled' is distinct from 'false'::jsonb then raise exception 'Mixed review changed; capture is held' using errcode='42501';end if;
 site_summary:=sb_v11_external_private.studio_mixed_summary(p_site,p_revision);
 if site_summary is null or site_summary->>'ok' is distinct from 'true' or jsonb_typeof(site_summary->'bindings') is distinct from 'array' or jsonb_array_length(site_summary->'bindings') not between 1 and 32 or jsonb_array_length(site_summary->'bindings')<>jsonb_array_length(review->'placements') then raise exception 'Mixed placement unavailable' using errcode='42501';end if;
 select x.settings_json into site from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' for share;
 if not found or jsonb_typeof(site) is distinct from 'object' or octet_length(site::text)>180000 then raise exception 'Site changed' using errcode='42501';end if;
 for row in select value from jsonb_array_elements(site_summary->'bindings') loop
  if row->>'designCurrent' is distinct from 'true' or row->>'placementPresent' is distinct from 'true' then raise exception 'Mixed placement needs review' using errcode='42501';end if;
  binding:=sb_v11_external_private.studio_mixed_binding('read',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,null,null,null,null,null,false);
  if binding is null or binding->>'status' is distinct from 'bound' or binding->'bindingRevision' is distinct from row->'bindingRevision' then raise exception 'Mixed placement changed' using errcode='42501';end if;
  queue:=sb_v11_external_private.studio_mixed_binding('queue',p_site,(row->>'pageId')::uuid,(row->>'blockId')::uuid,p_revision,binding->>'siteStamp',(row->>'bindingRevision')::bigint,null,null,null,true);
  if queue is null or queue->>'ok' is distinct from 'true' or queue->'queue'->>'ok' is distinct from 'true' or jsonb_typeof(queue->'queue'->'entries') is distinct from 'array' or queue->'queue'->>'scope' is distinct from binding->'candidate'->>'scope' or queue->'queue'->'revision' is distinct from binding->'candidate'->'revision' or queue->'queue'->'groupId' is distinct from binding->'candidate'->'groupId' or queue->'queue'->'kind' is distinct from binding->'candidate'->'kind' then raise exception 'Mixed queue changed' using errcode='42501';end if;
  if (select count(*) from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId' and v->'bindingRevision'=row->'bindingRevision' and v->>'state'='current')<>1 then raise exception 'Mixed review placement changed' using errcode='42501';end if;
  select v->'entries' into labels from jsonb_array_elements(review->'placements') v where v->'pageId'=row->'pageId' and v->'blockId'=row->'blockId';
  if jsonb_typeof(labels) is distinct from 'array' or jsonb_array_length(labels)<>jsonb_array_length(queue->'queue'->'entries') or jsonb_array_length(labels) not between 1 and 200 then raise exception 'Mixed source review changed' using errcode='42501';end if;
  count_items:=count_items+jsonb_array_length(labels);if count_items>400 then raise exception 'Mixed projection limit' using errcode='22023';end if;
  pos:=0;refs:='[]'::jsonb;
  for item in select value from jsonb_array_elements(queue->'queue'->'entries') loop
   label:=labels->pos;
   if label->>'title' is distinct from item->>'title' or label->>'kind' is distinct from item->>'kind' or label->'position' is distinct from to_jsonb(pos) then raise exception 'Mixed order changed' using errcode='42501';end if;
   if item->>'kind'='video' then
    if (select count(*) from jsonb_object_keys(item))<>5 or not(item?'id' and item?'stamp' and item?'privateUpload' and item?'title' and item?'kind') or coalesce(item->>'stamp','')!~'^[a-f0-9]{64}$' or jsonb_typeof(item->'privateUpload') is distinct from 'boolean' then raise exception 'Invalid typed native reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','video','id',item->'id','stamp',item->'stamp','privateUpload',item->'privateUpload');
   elsif item->>'kind'='external' then
    if (select count(*) from jsonb_object_keys(item))<>6 or not(item?'id' and item?'sourceRevision' and item?'assignmentRevision' and item?'title' and item?'provider' and item?'kind') or item->>'provider' not in('youtube','vimeo') or (item->>'sourceRevision')::bigint not between 1 and 9007199254740990 or (item->>'assignmentRevision')::bigint not between 1 and 9007199254740990 then raise exception 'Invalid typed link reference' using errcode='42501';end if;
    ref:=jsonb_build_object('kind','external','id',item->'id','sourceRevision',item->'sourceRevision','assignmentRevision',item->'assignmentRevision');
   else raise exception 'Mixed source unavailable' using errcode='42501';end if;
   if coalesce(ref->>'id','')!~'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$' then raise exception 'Invalid typed reference' using errcode='42501';end if;
   if exists(select 1 from jsonb_array_elements(refs) v where v->'ref'->'id'=ref->'id' and v->'ref'->'kind'=ref->'kind') then raise exception 'Duplicate typed reference' using errcode='42501';end if;
   -- Frozen label/intent is historical evidence only; actual access ALWAYS private/held.
   refs:=refs||jsonb_build_array(jsonb_build_object('ref',ref,'position',pos,'title',label->'title','reviewAudience',label->'audience','requestedVisibility',label->'requestedVisibility','rightsState',label->'rightsState','hold',label->'hold','audience','owner-only'));
   pos:=pos+1;
  end loop;
  placements:=placements||jsonb_build_array(jsonb_build_object('pageId',row->'pageId','blockId',row->'blockId','bindingRevision',row->'bindingRevision','siteStamp',binding->'siteStamp','kind',queue->'queue'->'kind','groupId',queue->'queue'->'groupId','groupScope',queue->'queue'->'scope','groupRevision',queue->'queue'->'revision','entries',refs));
 end loop;
 again:=sb_v11_external_private.studio_mixed_rights_review(p_site,p_revision,p_review_stamp);
 if again is distinct from review then raise exception 'Mixed rights review changed' using errcode='42501';end if;
 body:=jsonb_build_object('version',1,'scope','mixed-bindings-only','siteId',p_site,'siteRevision',p_revision,'designSha',encode(sha256(convert_to(site::text,'UTF8')),'hex'),'reviewStamp',p_review_stamp,'audience','owner-only','publication','held','placements',placements);
 if octet_length(body::text)>180000 then raise exception 'Mixed projection limit' using errcode='22023';end if;
 return jsonb_build_object('manifest',body,'manifestKey',encode(sha256(convert_to(body::text,'UTF8')),'hex'));
end$$;
-- It is not a public API. Future exact capture may invoke internally, only after separate review.
revoke all on function sb_v11_external_private.project_studio_mixed_capture(uuid,bigint,text) from public,anon,authenticated,service_role;

create function sb_v11_external_private.lock_studio_native_capture(p_owner uuid,p_draft jsonb,p_initial jsonb)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare g record;d record;parent uuid;k text;native jsonb;ids uuid[];n int:=0;locked_count int;v uuid;
begin
 if p_owner is null or p_owner is distinct from auth.uid() or current_setting('transaction_isolation')<>'read committed'
 or jsonb_typeof(p_initial) is distinct from 'object' or p_initial->'version' is distinct from '1'::jsonb or jsonb_typeof(p_initial->'groups') is distinct from 'array' or jsonb_array_length(p_initial->'groups')>120 or octet_length(p_initial::text)>180000
 or p_initial is distinct from sb_v11_group_guard.build_release_manifest(p_owner,p_draft) then return null;end if;
 -- Existing order: owner 11,23,713. Parent FOR UPDATE locks fence new FK references;
 -- per-parent member locks also fence reorder/delete and unchanged FK updates.
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,11));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,23));
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,713));
 for g in select distinct x->>'kind' kind,(x->>'groupId')::uuid id from jsonb_array_elements(p_initial->'groups') x order by 1,2 loop
  if g.kind='private-playlist' then
   select x.* into d from public.sb_v11_private_playlist_drafts x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   if d.legacy_playlist_id is not null then
    perform 1 from public.sb_playlists x where x.id=d.legacy_playlist_id and x.owner_id=p_owner and x.is_public=false for update;
    if not found then return null;end if;
    perform 1 from public.sb_playlist_movies x where x.playlist_id=d.legacy_playlist_id order by x.movie_id limit 51 for share;
    get diagnostics locked_count=row_count;
    if locked_count>50 then return null;end if;
   end if;
  elsif g.kind='playlist' then
   perform 1 from public.sb_playlists x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_playlist_movies x where x.playlist_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-collection' then
   perform 1 from public.sb_collections x where x.id=g.id and x.created_by=p_owner for update;
   if not found then return null;end if;
   perform 1 from public.sb_collection_movies x where x.collection_id=g.id order by x.movie_id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind='existing-channel' then
   perform 1 from public.sb_channels x where x.id=g.id and x.owner_id=p_owner for update;
   if not found then return null;end if;
   -- Include currently unpublished rows; otherwise status edits could add a phantom to capture.
   perform 1 from public.sb_movies x where x.channel_id=g.id order by x.id limit 201 for share;
   get diagnostics locked_count=row_count;if locked_count>200 then return null;end if;
  elsif g.kind in('channel','collection') then
   perform 1 from public.sb_v11_creator_groups x where x.id=g.id and x.owner_id=p_owner and x.kind=g.kind for update;
   if not found then return null;end if;
   perform 1 from public.sb_v11_creator_group_titles x where x.group_id=g.id and x.owner_id=p_owner order by x.movie_id limit 101 for share;
   get diagnostics locked_count=row_count;if locked_count>100 then return null;end if;
  elsif g.kind not in('video','private-video') then return null;
  end if;
 end loop;
 -- Lock all exact V1 movie rows regardless of being mixed, private or legacy.
 select coalesce(array_agg(distinct (t->>'titleId')::uuid order by (t->>'titleId')::uuid),array[]::uuid[]) into ids
 from jsonb_array_elements(p_initial->'groups') grp cross join lateral jsonb_array_elements(grp->'titles') t;
 if cardinality(ids)>400 then return null;end if;
 foreach v in array ids loop
  perform 1 from public.sb_movies x where x.id=v and x.owner_id=p_owner for share;
  if not found then return null;end if;
 end loop;
 if not sb_v11_group_guard.lock_direct_release_sources(p_owner,p_draft) then return null;end if;
 -- A separate volatile SQL statement sees any committed changes after a contended row lock.
 native:=sb_v11_group_guard.build_release_manifest(p_owner,p_draft);
 if native is distinct from p_initial then return null;end if;
 return native;
end$$;
revoke all on function sb_v11_external_private.lock_studio_native_capture(uuid,jsonb,jsonb) from public,anon,authenticated,service_role;
create function sb_v11_group_guard.release_source_version(p_type text,p_url text,p_mux text,p_duration numeric)
returns text language sql immutable security invoker set search_path='' as $$
 select case when nullif(btrim(p_type),'') is null or (nullif(btrim(p_url),'') is null and nullif(btrim(p_mux),'') is null) then null
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_type,p_url,p_mux,p_duration)::text,'UTF8')),'hex') end
$$;
revoke all on function sb_v11_group_guard.release_source_version(text,text,text,numeric) from public,anon,authenticated,service_role;
create function sb_v11_group_guard.bind_release_sources(p_owner uuid,p_titles jsonb)
returns jsonb language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_agg(t.item||jsonb_build_object('sourceVersion',sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)) order by t.ord),'[]'::jsonb)
 from jsonb_array_elements(p_titles) with ordinality t(item,ord)
 left join public.sb_movies m on m.id=(t.item->>'titleId')::uuid and m.owner_id=p_owner
$$;
revoke all on function sb_v11_group_guard.bind_release_sources(uuid,jsonb) from public,anon,authenticated,service_role;
