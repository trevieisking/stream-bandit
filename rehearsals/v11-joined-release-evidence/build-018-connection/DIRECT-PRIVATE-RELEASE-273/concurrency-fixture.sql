\set ON_ERROR_STOP on
create role anon;create role authenticated;create role service_role;create schema auth;create schema sb_v11_group_guard;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.actor',true),'')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('is_anonymous',false)$$;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text);
create function public.sb_is_owner() returns boolean language sql stable as $$select auth.uid()='11111111-1111-4111-8111-111111111111'::uuid$$;
create table public.sb_movies(id uuid primary key,owner_id uuid,status text,title text,source_type text,tags text[],v11_visibility_intent text,video_url text,mux_playback_url text,duration_seconds numeric);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,page_type text,status text,slug text,settings_json jsonb,v11_revision bigint);
create table public.sb_v11_release_candidates(id uuid primary key,owner_id uuid not null,site_id uuid not null,revision bigint not null,snapshot jsonb not null,group_manifest jsonb,group_manifest_key text not null default 'legacy-empty',created_at timestamptz default now(),unique(owner_id,site_id,revision,group_manifest_key));
create table public.sb_v11_video_rights_declarations(movie_id uuid,owner_id uuid,state text,declaration_version int,source_version text);
insert into sb_profiles values('11111111-1111-4111-8111-111111111111','active','admin','owner');
insert into sb_movies values('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','draft','Fictional direct video','mux',array['__sb_v11_owner_upload_v1'],'private','https://stream.mux.com/fictional-direct.m3u8','https://stream.mux.com/fictional-direct.m3u8',5);
insert into sb_site_pages values('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','v11_account_draft','draft','v11-account-draft-11111111-1111-4111-8111-111111111111','{"forms":[],"pages":[]}',1);

-- Preserve historical copies; include exact owned existing channel and collection link sets.
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape_v4
check (
 (group_manifest is null and group_manifest_key='legacy-empty' and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection" || @.type == "draft-playlist")'))
 or (group_manifest is not null and pg_catalog.jsonb_typeof(group_manifest)='object'
  and group_manifest->'version'='1'::jsonb and pg_catalog.jsonb_typeof(group_manifest->'groups')='array'
  and pg_catalog.octet_length(group_manifest::text)<=180000
  and ((pg_catalog.jsonb_array_length(group_manifest->'groups')=0 and group_manifest_key='legacy-empty'
        and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection" || @.type == "draft-playlist")'))
       or (pg_catalog.jsonb_array_length(group_manifest->'groups')>0 and group_manifest_key~'^[0-9a-f]{64}$'
        and pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection" || @.type == "draft-playlist" || @.type == "video" || @.type == "playlist" || @.type == "channel" || @.type == "collection")'))))
);
-- Candidate only: distinct private upload block, no public release or provider grant.
-- Reuses the existing account draft document and private-upload source eligibility;
-- no new table, existing data mutation, permission change or source URLs returned.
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

-- Writes of the newly recognized type cannot move it into legacy/public pages.
-- Lock each newly linked source until document commit. Unchanged stale links
-- may be kept or removed so later removal of an upload never traps the editor.
create function sb_v11_group_guard.validate_private_video_draft()
returns trigger language plpgsql security definer set search_path='' as $$
declare prev jsonb:='[]'::jsonb;next_refs jsonb;ref jsonb;v uuid;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_site_pages' then raise exception 'Invalid trigger source';end if;
 if TG_OP='UPDATE' then
  prev:=sb_v11_group_guard.private_video_refs(old.settings_json);
  if jsonb_array_length(prev)>0 and (old.page_type is distinct from 'v11_account_draft' or old.status is distinct from 'draft' or old.slug is distinct from ('v11-account-draft-'||old.owner_id::text) or new.id is distinct from old.id or new.owner_id is distinct from old.owner_id or new.page_type is distinct from old.page_type or new.status is distinct from old.status or new.slug is distinct from old.slug) then raise exception 'Private video scope cannot transfer' using errcode='42501';end if;
 end if;
 next_refs:=sb_v11_group_guard.private_video_refs(new.settings_json);
 if jsonb_array_length(next_refs)>0 and (new.owner_id is null or new.page_type is distinct from 'v11_account_draft' or new.status is distinct from 'draft' or new.slug is distinct from ('v11-account-draft-'||new.owner_id::text) ) then raise exception 'Private video unavailable outside owner draft' using errcode='42501';end if;
 if jsonb_array_length(next_refs)>0 then
  perform 1 from public.sb_profiles p where p.id=new.owner_id and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;
  if not found then raise exception 'Private video owner inactive' using errcode='42501';end if;
 end if;
 for ref in select value from jsonb_array_elements(next_refs) order by value->>'videoId',value->>'pageId',value->>'blockId' loop
  if prev @> jsonb_build_array(ref) then continue;end if;
  v:=(ref->>'videoId')::uuid;
  -- Exact predicate in the row-locking statement: PostgreSQL rechecks
  -- it after waiting for concurrent source edits.
  perform 1 from public.sb_movies m where m.id=v and m.owner_id=new.owner_id and not(m.id=any(array['b9ba8709-0e35-41a4-85b8-9ac9bf7517fe','78bb561d-f07a-4aef-acf7-7a786c483e52','7e69d80f-3638-428c-a3af-300d93c3d830','aa8095a4-f7e0-44db-acf2-8a574bda121f','5012fffd-215c-4b2e-8f0b-415322a130cb','18e3e997-2b5a-44b9-8dba-73d8af60c22d','9b6b9247-30db-448c-94a6-8ffea47ba21b','547e7b4c-cc1e-418a-a54a-ffe496e8c342','96f0a890-6072-4b1e-89fc-bf04f062a425','73ae8ec7-063d-4d2e-9b75-cc572085310b','2cf89c8e-764e-4f59-90a3-47e0253da3ac','752b521d-1f3b-4952-a8d0-c4040704e525','6643a40f-139c-44cd-9bee-0b3796856ce3','f60673c0-731c-458f-8d05-e2398242b3c1','2ff7578c-68e9-4cf3-8b9d-29f8560053c2','2a51a07b-c48a-4994-82ad-f35b23722722']::uuid[])) and m.status='draft' and m.source_type='mux'
  and '__sb_v11_owner_upload_v1'=any(m.tags) and not('__sb_v11_private_removed_v1'=any(m.tags))
  and m.video_url=m.mux_playback_url and m.video_url~'^https://stream[.]mux[.]com/[A-Za-z0-9_-]{5,128}[.]m3u8$'
  and m.duration_seconds>0 and m.duration_seconds<=86400 and char_length(m.title) between 1 and 240 and char_length(pg_catalog.btrim(m.title))>0 and m.title!~'[[:cntrl:]]'
  and (m.v11_visibility_intent is null or m.v11_visibility_intent in ('private','public')) for share;
  if not found then raise exception 'Private video unavailable' using errcode='42501';end if;
 end loop;
 return new;
end $$;
revoke all on function sb_v11_group_guard.validate_private_video_draft() from public,anon,authenticated,service_role;
create trigger sb_v11_private_video_draft_insert before insert on public.sb_site_pages for each row when(jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.validate_private_video_draft();
create trigger sb_v11_private_video_draft_update before update of id,settings_json,owner_id,page_type,slug,status on public.sb_site_pages for each row when(jsonb_path_exists(old.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")') or jsonb_path_exists(new.settings_json,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.validate_private_video_draft();

-- Owner-only picker. Internal helper is not externally callable. 200 max, fail
-- closed instead of silently omitting a choice. Exact ID reads reveal no source.
create function public.sb_v11_private_video_studio_metadata(p_video uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare a uuid:=auth.uid();rows jsonb;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_video is not null then
  select jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) into rows from public.sb_movies m where m.id=p_video and sb_v11_group_guard.private_video_eligible(a,m.id);
  if rows is null then return jsonb_build_object('ok',true,'available',false);end if;
  return jsonb_build_object('ok',true,'available',true,'video',rows);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) order by m.title,m.id),'[]'::jsonb) into rows from (select id,title from public.sb_movies m where m.owner_id=a and sb_v11_group_guard.private_video_eligible(a,m.id) order by m.title,m.id limit 201) m;
 if jsonb_array_length(rows)>200 then raise exception 'Private video selection limit' using errcode='22023';end if;
 return jsonb_build_object('ok',true,'choices',rows);
end $$;
revoke all on function public.sb_v11_private_video_studio_metadata(uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_private_video_studio_metadata(uuid) to authenticated;

-- Service-only data behind the existing Edge active owner authentication. Exact
-- site/id/revision/page/block; the caller never provides a video ID to this RPC.
create function public.sb_v11_read_saved_private_video(p_owner uuid,p_site uuid,p_revision bigint,p_page uuid,p_block uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare d jsonb;refs jsonb;v uuid;r jsonb;
begin
 if p_owner is null or p_site is null or p_revision is null or p_revision<1 or p_page is null or p_block is null or not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then return null;end if;
 select settings_json into d from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.v11_revision=p_revision and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||p_owner::text;
 if not found then return null;end if;
 refs:=sb_v11_group_guard.private_video_refs(d);
 select (x->>'videoId')::uuid into v from jsonb_array_elements(refs) x where x->>'pageId'=p_page::text and x->>'blockId'=p_block::text;
 if not found or not sb_v11_group_guard.private_video_eligible(p_owner,v) then return null;end if;
 select jsonb_build_object('id',m.id,'title',m.title,'privateUpload',true) into r from public.sb_movies m where m.id=v and m.owner_id=p_owner;
 return r;
end $$;
revoke all on function public.sb_v11_read_saved_private_video(uuid,uuid,bigint,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_saved_private_video(uuid,uuid,bigint,uuid,uuid) to service_role;

-- Older immutable release builder does not know draft-video. Until a dedicated
-- manifest capture is verified, even direct candidate inserts/updates fail closed.
create function sb_v11_group_guard.hold_private_video_release()
returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 raise exception 'Private video release capture not connected' using errcode='42501';
end $$;
revoke all on function sb_v11_group_guard.hold_private_video_release() from public,anon,authenticated,service_role;
create trigger sb_v11_private_video_release_hold_insert before insert on public.sb_v11_release_candidates for each row when(jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
create trigger sb_v11_private_video_release_hold_update before update of snapshot on public.sb_v11_release_candidates for each row when(jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
CREATE OR REPLACE FUNCTION sb_v11_group_guard.release_source_version(p_type text, p_url text, p_mux text, p_duration numeric)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when nullif(btrim(p_type),'') is null or (nullif(btrim(p_url),'') is null and nullif(btrim(p_mux),'') is null) then null
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(jsonb_build_array(p_type,p_url,p_mux,p_duration)::text,'UTF8')),'hex') end
$function$;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.bind_release_sources(p_owner uuid, p_titles jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select coalesce(jsonb_agg(t.item||jsonb_build_object('sourceVersion',sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds)) order by t.ord),'[]'::jsonb)
 from jsonb_array_elements(p_titles) with ordinality t(item,ord)
 left join public.sb_movies m on m.id=(t.item->>'titleId')::uuid and m.owner_id=p_owner
$function$;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.release_manifest_key(p_manifest jsonb)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
 select case when pg_catalog.jsonb_array_length(p_manifest->'groups')=0 then 'legacy-empty'
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_manifest::text,'UTF8')),'hex') end;
$function$;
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
$function$;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.validate_frozen_release()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare normal jsonb; actual jsonb;
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid source'; end if;
 if TG_OP='UPDATE' then
  if new is distinct from old then raise exception 'Frozen release cannot be changed; capture a separate candidate' using errcode='23514'; end if;
  return new;
 end if;
 if not exists(select 1 from public.sb_site_pages s where s.id=new.site_id and s.owner_id=new.owner_id
       and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||new.owner_id::text
       and s.v11_revision=new.revision and s.settings_json=new.snapshot) then raise exception 'Invalid saved draft' using errcode='23514'; end if;
 normal:=coalesce(new.group_manifest,'{"version":1,"groups":[]}'::jsonb);
 actual:=sb_v11_group_guard.build_release_manifest(new.owner_id,new.snapshot);
 if actual is null or normal is distinct from actual or new.group_manifest_key is distinct from sb_v11_group_guard.release_manifest_key(actual) then raise exception 'Group manifest changed; reopen draft' using errcode='23514'; end if;
 return new;
end;
$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_capture_release_candidate(p_owner uuid, p_site uuid, p_revision bigint, p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare draft jsonb; actual bigint; manifest jsonb; manifest_key text; existing record;
begin
 if p_owner is null or p_site is null or p_id is null or p_revision is null or p_revision<1 then return 0; end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner'); if not found then return 0; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,11));
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text,23));
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update; if not found then return 0; end if;
 select settings_json,v11_revision into draft,actual from public.sb_site_pages where id=p_site and owner_id=p_owner and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text for update;
 if not found or actual is distinct from p_revision or draft is null or pg_catalog.jsonb_typeof(draft->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(draft->'pages') is distinct from 'array' then return 0; end if;
 if pg_catalog.jsonb_array_length(draft->'pages')=0 or pg_catalog.octet_length(draft::text)>180000 then return 0; end if;
 manifest:=sb_v11_group_guard.build_release_manifest(p_owner,draft);if manifest is null then return 0; end if;
 manifest_key:=sb_v11_group_guard.release_manifest_key(manifest);
 select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c where c.owner_id=p_owner and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=manifest_key;
 if found then return case when existing.snapshot=draft and coalesce(existing.group_manifest,'{"version":1,"groups":[]}'::jsonb)=manifest then 1 else 0 end; end if;
 if (select pg_catalog.count(*) from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site)>=5 then return 0; end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_id,p_owner,p_site,p_revision,draft,manifest,manifest_key);
 return 1;
end;
$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_check_release_candidate(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select pg_catalog.jsonb_build_object(
  'revision',c.revision,
  'currentRevision',s.v11_revision,
  'pageCount',case when pg_catalog.jsonb_typeof(c.snapshot->'pages')='array' then pg_catalog.jsonb_array_length(c.snapshot->'pages') else 0 end,
  'formCount',case when pg_catalog.jsonb_typeof(c.snapshot->'forms')='array' then pg_catalog.jsonb_array_length(c.snapshot->'forms') else 0 end,
  'hasDesign',coalesce(pg_catalog.jsonb_typeof(c.snapshot->'design')='object',false),
  'comparison',case when c.revision=s.v11_revision then
   case when c.snapshot=s.settings_json and coalesce(c.group_manifest,'{"version":1,"groups":[]}'::jsonb)=sb_v11_group_guard.build_release_manifest(p_owner,s.settings_json) then 'matches' else 'mismatch' end
   when c.revision<s.v11_revision then 'earlier' else 'mismatch' end)
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
$function$;
CREATE OR REPLACE FUNCTION public.sb_v11_frozen_release_audience(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 select coalesce(jsonb_agg(jsonb_build_object('kind',g.item->>'kind','groupIntent',
   case when g.item->>'groupAudience' in ('private','public') then g.item->>'groupAudience' else 'unspecified' end,
   'titles',coalesce((select jsonb_agg(case when t.item->>'audienceIntent' in ('private','public') then t.item->>'audienceIntent' else 'unspecified' end order by t.ord) from jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)),'[]'::jsonb)) order by g.ord),'[]'::jsonb)
 into groups from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord);
 return jsonb_build_object('revision',rev,'captured',true,'groups',groups);
end $function$;
CREATE OR REPLACE FUNCTION public.sb_v11_frozen_release_labels(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
 select coalesce(jsonb_agg(jsonb_build_object('kind',g.item->>'kind','name',g.item->>'name','titles',coalesce(
   (select jsonb_agg(t.item->>'title' order by t.ord) from jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)),'[]'::jsonb)) order by g.ord),'[]'::jsonb)
 into groups from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord);
 return jsonb_build_object('revision',rev,'captured',true,'groups',groups);
end $function$;
CREATE OR REPLACE FUNCTION public.sb_v11_release_declaration_status(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$;
CREATE OR REPLACE FUNCTION public.sb_v11_release_source_checks(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare manifest jsonb; rev bigint; declarations jsonb; groups jsonb; summary jsonb;
begin
 select c.group_manifest,c.revision into manifest,rev
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner and s.status='draft'
 and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found then return null; end if;
 declarations:=public.sb_v11_release_declaration_status(p_owner,p_site,p_id);
 if declarations is null then return null; end if;
 if manifest is null then
  return jsonb_build_object('releaseDeclarations',declarations,'sourceChecks',jsonb_build_object('revision',rev,'captured',false,'groups','[]'::jsonb,'review',jsonb_build_object('knownSources',0,'knownPlacements',0,'unrecordedPlacements',0)));
 end if;
 if jsonb_typeof(manifest) is distinct from 'object' or manifest->'version' is distinct from '1'::jsonb or jsonb_typeof(manifest->'groups') is distinct from 'array' or octet_length(manifest::text)>180000 then return null; end if;
 with media_groups as (
  select g.item,g.ord from jsonb_array_elements(manifest->'groups') with ordinality g(item,ord)
 ), items as (
  select g.ord group_ord,t.ord title_ord,t.item->>'titleId' title_id,
   case when t.item->>'sourceVersion'~'^[0-9a-f]{64}$' then t.item->>'sourceVersion' else null end frozen_version,
   t.item->>'audienceIntent' intent,
   declarations->'groups'->(g.ord-1)::int->'titles'->>(t.ord-1)::int declaration,
   case when m.id is null or m.status not in ('draft','published') or '__sb_v11_private_removed_v1'=any(m.tags) then 'unavailable'
   when t.item->>'sourceVersion' is null or t.item->>'sourceVersion' !~ '^[0-9a-f]{64}$' then 'unrecorded'
   when sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) is null then 'unavailable'
   when t.item->>'sourceVersion' is distinct from sb_v11_group_guard.release_source_version(m.source_type,m.video_url,m.mux_playback_url,m.duration_seconds) then 'changed'
   else 'metadata-match' end source_status
  from media_groups g cross join lateral jsonb_array_elements(g.item->'titles') with ordinality t(item,ord)
  left join public.sb_movies m on m.id=case when t.item->>'titleId'~'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (t.item->>'titleId')::uuid else null end and m.owner_id=p_owner
 ), pending as (
  select * from items where intent='public' and declaration is distinct from 'recorded-current-source'
 )
 select coalesce((select jsonb_agg(jsonb_build_object('kind',g.item->>'kind','titles',coalesce((select jsonb_agg(i.source_status order by i.title_ord) from items i where i.group_ord=g.ord),'[]'::jsonb)) order by g.ord) from media_groups g),'[]'::jsonb),
 jsonb_build_object('knownSources',(select count(distinct (title_id,frozen_version)) from pending where frozen_version is not null),
  'knownPlacements',(select count(*) from pending where frozen_version is not null),
  'unrecordedPlacements',(select count(*) from pending where frozen_version is null))
 into groups,summary;
 return jsonb_build_object('releaseDeclarations',declarations,'sourceChecks',jsonb_build_object('revision',rev,'captured',true,'groups',groups,'review',summary));
end $function$;
create trigger sb_v11_release_frozen_manifest before insert or update on public.sb_v11_release_candidates for each row execute function sb_v11_group_guard.validate_frozen_release();
\ir migration.sql
