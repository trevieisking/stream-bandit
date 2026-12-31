-- Future immutable candidate: exact stored source metadata fingerprint, not asset identity.
-- Historical manifests never backfilled. No source URLs or hashes in client projections.
begin;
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
create or replace function sb_v11_group_guard.build_release_manifest(p_owner uuid,p_draft jsonb)
returns jsonb language plpgsql stable security invoker set search_path='' as $$
declare
 page jsonb; block jsonb; p_id uuid; b_id uuid; g_id uuid; group_kind text; label text;
 total int; eligible int; distinct_count int; playlist_public boolean; channel_official boolean; entries jsonb; manifest jsonb:='[]'::jsonb; mixed jsonb;
 uuid_re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
 retired constant uuid[]:=array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[];
begin
 if p_owner is null or p_draft is null then return null; end if;
 if pg_catalog.jsonb_typeof(p_draft) is distinct from 'object' or pg_catalog.jsonb_typeof(p_draft->'pages') is distinct from 'array' or pg_catalog.jsonb_array_length(p_draft->'pages')>12 or pg_catalog.octet_length(p_draft::text)>180000 then return null; end if;
 if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null; end if;
 for page in select value from pg_catalog.jsonb_array_elements(p_draft->'pages') loop
  if pg_catalog.jsonb_typeof(page) is distinct from 'object' then return null; end if;
  if not (page ? 'blocks') then continue; end if;
  if pg_catalog.jsonb_typeof(page->'blocks') is distinct from 'array' or pg_catalog.jsonb_array_length(page->'blocks')>100 then return null; end if;
  for block in select value from pg_catalog.jsonb_array_elements(page->'blocks') loop
   if pg_catalog.jsonb_typeof(block) is distinct from 'object' then return null; end if;
   if coalesce(block->>'type','') not in ('draft-channel','draft-collection','draft-playlist','video','playlist','channel','collection') then continue; end if;
   if page->>'mode' is distinct from 'video' or coalesce(page->>'id','')!~*uuid_re or coalesce(block->>'id','')!~*uuid_re or coalesce(block->>'sourceId','')!~*uuid_re or (select count(*) from pg_catalog.jsonb_object_keys(block))<>3 then return null; end if;
   p_id:=(page->>'id')::uuid;b_id:=(block->>'id')::uuid;g_id:=(block->>'sourceId')::uuid;group_kind:=case when block->>'type' in ('video','playlist') then block->>'type' when block->>'type' in ('channel','collection') then 'existing-'||(block->>'type') else substring(block->>'type' from 7) end;
   if exists(select 1 from pg_catalog.jsonb_array_elements(manifest) x where x->>'pageId'=p_id::text and x->>'blockId'=b_id::text) then return null; end if;
   if block->>'type'='draft-playlist' then
    mixed:=sb_v11_group_guard.mixed_playlist_snapshot(p_owner,g_id);
    if mixed is null then return null; end if;
    manifest:=manifest||pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object('pageId',p_id,'blockId',b_id,'groupId',g_id,'kind','private-playlist','name',mixed->>'name','groupAudience','private','titles',mixed->'titles'));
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
$$;
revoke all on function sb_v11_group_guard.build_release_manifest(uuid,jsonb) from public,anon,authenticated,service_role;


create or replace function sb_v11_group_guard.sync_mixed_playlist_frozen_release()
returns trigger language plpgsql security definer set search_path='' as $$
declare refs jsonb; ref jsonb; d uuid; parent uuid; current_meta jsonb; exact_group jsonb; n integer;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 if TG_OP='DELETE' then
  delete from public.sb_v11_private_playlist_placements where scope='release' and reference_id=old.id and owner_id=old.owner_id;
  return null;
 end if;
 if TG_OP<>'INSERT' then raise exception 'Frozen reference cannot be changed' using errcode='23514';end if;
 refs:=sb_v11_group_guard.mixed_playlist_refs(new.snapshot);
 if jsonb_array_length(refs)=0 then return null;end if;
 if not exists(select 1 from public.sb_site_pages p where p.id=new.site_id and p.owner_id=new.owner_id and p.page_type='v11_account_draft' and p.status='draft' and p.slug='v11-account-draft-'||p.owner_id::text and p.v11_revision=new.revision and p.settings_json=new.snapshot) then raise exception 'Invalid current saved draft' using errcode='42501';end if;
 if new.group_manifest is null or jsonb_typeof(new.group_manifest->'groups') is distinct from 'array' then raise exception 'Missing private manifest' using errcode='23514';end if;
 for ref in select value from jsonb_array_elements(refs) order by value->>'draftId',value->>'pageId',value->>'blockId' loop
  d:=(ref->>'draftId')::uuid;
  -- Only exact saved placements qualify; no reconstruction from unregistered IDs.
  if not exists(select 1 from public.sb_v11_private_playlist_placements x where x.scope='draft' and x.reference_id=new.site_id and x.owner_id=new.owner_id and x.draft_id=d) then raise exception 'Missing saved dependency' using errcode='42501';end if;
  select x.legacy_playlist_id into parent from public.sb_v11_private_playlist_drafts x where x.id=d and x.owner_id=new.owner_id;
  if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
  if parent is not null then
   perform 1 from public.sb_playlists where id=parent and owner_id=new.owner_id and is_public=false for share;
   if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
  end if;
  perform 1 from public.sb_v11_private_playlist_drafts where id=d and owner_id=new.owner_id and legacy_playlist_id is not distinct from parent for share;
  if not found then raise exception 'Private playlist unavailable' using errcode='42501';end if;
  current_meta:=sb_v11_group_guard.mixed_playlist_snapshot(new.owner_id,d);
  if current_meta is null then raise exception 'Private playlist unavailable' using errcode='42501';end if;
  select count(*) into n from jsonb_array_elements(new.group_manifest->'groups') x where x->>'pageId'=ref->>'pageId' and x->>'blockId'=ref->>'blockId';
  if n<>1 then raise exception 'Missing or ambiguous frozen playlist' using errcode='23514';end if;
  select x into exact_group from jsonb_array_elements(new.group_manifest->'groups') x where x->>'pageId'=ref->>'pageId' and x->>'blockId'=ref->>'blockId';
  if exact_group is distinct from jsonb_build_object('pageId',ref->>'pageId','blockId',ref->>'blockId','groupId',ref->>'draftId','kind','private-playlist','name',current_meta->>'name','groupAudience','private','titles',sb_v11_group_guard.bind_release_sources(new.owner_id,current_meta->'titles')) then raise exception 'Private playlist changed during capture' using errcode='23514';end if;
  insert into public.sb_v11_private_playlist_placements(scope,reference_id,owner_id,draft_id) values('release',new.id,new.owner_id,d) on conflict(scope,reference_id,draft_id) do nothing;
  if not exists(select 1 from public.sb_v11_private_playlist_placements x where x.scope='release' and x.reference_id=new.id and x.owner_id=new.owner_id and x.draft_id=d) then raise exception 'Conflicting frozen dependency' using errcode='42501';end if;
 end loop;
 return null;
end $$;
revoke all on function sb_v11_group_guard.sync_mixed_playlist_frozen_release() from public,anon,authenticated,service_role;

-- Current owner-authored declarations for exact frozen title identities; NOT proof of license or public access.
create or replace function public.sb_v11_release_declaration_status(p_owner uuid,p_site uuid,p_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare manifest jsonb; rev bigint; groups jsonb;
begin
 select c.group_manifest,c.revision into manifest,rev
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found then return null; end if;
 if manifest is null then return jsonb_build_object('revision',rev,'captured',false,'groups','[]'::jsonb); end if;
 if jsonb_typeof(manifest) is distinct from 'object' or manifest->'version' is distinct from '1'::jsonb or jsonb_typeof(manifest->'groups') is distinct from 'array' or octet_length(manifest::text)>180000 then return null; end if;
 select coalesce(jsonb_agg(jsonb_build_object('kind',g.item->>'kind','titles',coalesce((
  select jsonb_agg(case
   when t.item->>'audienceIntent'='private' then 'private-plan'
   when t.item->>'audienceIntent' is distinct from 'public' then 'audience-unrecorded'
   when m.id is null or m.status not in ('draft','published') or '__sb_v11_private_removed_v1'=any(m.tags) then 'unavailable'
   when m.v11_visibility_intent is distinct from 'public' then 'intent-changed'
   when m.status is distinct from 'draft' or m.source_type is distinct from 'mux' or not ('__sb_v11_owner_upload_v1'=any(m.tags))
     or m.video_url is null or m.video_url is distinct from m.mux_playback_url or m.video_url !~ '^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$' then 'separate-evidence'
   when t.item->>'sourceVersion' is null or t.item->>'sourceVersion' !~ '^[0-9a-f]{64}$' or t.item->>'sourceVersion' is distinct from sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) then 'needs-review'
   when d.movie_id is null then 'not-recorded'
   when d.state='withdrawn' then 'withdrawn'
   when d.state='declared' and d.declaration_version=1 and d.source_version=pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)::text,'UTF8')),'hex') then 'recorded-current-source'
   else 'needs-review' end order by t.ord)
  from jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)
  left join public.sb_movies m on m.id=case when t.item->>'titleId'~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (t.item->>'titleId')::uuid else null end and m.owner_id=p_owner
  left join public.sb_v11_video_rights_declarations d on d.movie_id=m.id and d.owner_id=p_owner
 ),'[]'::jsonb)) order by g.ord),'[]'::jsonb)
 into groups from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord);
 return jsonb_build_object('revision',rev,'captured',true,'groups',groups);
end $$;
revoke all on function public.sb_v11_release_declaration_status(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_release_declaration_status(uuid,uuid,uuid) to service_role;

commit;
