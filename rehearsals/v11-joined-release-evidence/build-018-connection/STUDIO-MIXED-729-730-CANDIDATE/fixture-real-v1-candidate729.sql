-- Fixture only: exact actual candidate schema and deployed function definitions.
alter table public.sb_v11_release_candidates alter column revision set not null,alter column snapshot set not null,add column created_at timestamptz not null default now(),add column group_manifest jsonb,add column group_manifest_key text not null default 'legacy-empty';
alter table public.sb_v11_release_candidates add foreign key(owner_id) references public.sb_profiles(id) on delete cascade,add foreign key(site_id) references public.sb_site_pages(id) on delete cascade,add check(revision>0 and revision<9007199254740991),add check(jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=180000),add constraint sb_v11_release_unique_manifest unique(owner_id,site_id,revision,group_manifest_key),add constraint sb_v11_release_manifest_shape_v5 CHECK ((((group_manifest IS NULL) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((group_manifest IS NOT NULL) AND (jsonb_typeof(group_manifest) = 'object'::text) AND ((group_manifest -> 'version'::text) = '1'::jsonb) AND (jsonb_typeof((group_manifest -> 'groups'::text)) = 'array'::text) AND (octet_length((group_manifest)::text) <= 180000) AND (((jsonb_array_length((group_manifest -> 'groups'::text)) = 0) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((jsonb_array_length((group_manifest -> 'groups'::text)) > 0) AND (group_manifest_key ~ '^[0-9a-f]{64}$'::text) AND jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((((((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video") || @."type" == "video") || @."type" == "playlist") || @."type" == "channel") || @."type" == "collection")'::jsonpath))))));
alter table public.sb_v11_release_candidates enable row level security;
revoke all on public.sb_v11_release_candidates from public,anon,authenticated,service_role;
alter table public.sb_v11_creator_groups add unique(id,owner_id,kind);
alter table public.sb_v11_private_playlist_drafts add unique(id,owner_id);
create table public.sb_v11_group_placements(scope text not null,reference_id uuid not null,owner_id uuid not null,group_id uuid not null,kind text not null,constraint sb_v11_group_placements_group_id_owner_id_kind_fkey FOREIGN KEY (group_id, owner_id, kind) REFERENCES sb_v11_creator_groups(id, owner_id, kind) ON DELETE RESTRICT,constraint sb_v11_group_placements_kind_check CHECK ((kind = ANY (ARRAY['channel'::text, 'collection'::text]))),constraint sb_v11_group_placements_pkey PRIMARY KEY (scope, reference_id, group_id),constraint sb_v11_group_placements_scope_check CHECK ((scope = ANY (ARRAY['draft'::text, 'release'::text]))));
alter table public.sb_v11_group_placements enable row level security;revoke all on public.sb_v11_group_placements from public,anon,authenticated,service_role;
create table public.sb_v11_private_playlist_placements(scope text not null,reference_id uuid not null,owner_id uuid not null,draft_id uuid not null,constraint sb_v11_private_playlist_placements_draft_id_owner_id_fkey FOREIGN KEY (draft_id, owner_id) REFERENCES sb_v11_private_playlist_drafts(id, owner_id) ON DELETE RESTRICT,constraint sb_v11_private_playlist_placements_pkey PRIMARY KEY (scope, reference_id, draft_id),constraint sb_v11_private_playlist_placements_scope_check CHECK ((scope = ANY (ARRAY['draft'::text, 'release'::text]))));
alter table public.sb_v11_private_playlist_placements enable row level security;revoke all on public.sb_v11_private_playlist_placements from public,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.mixed_playlist_refs(p_doc jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare pg jsonb; b jsonb; refs jsonb:='[]'::jsonb; re constant text:='^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
begin
 if p_doc is null or not jsonb_path_exists(p_doc,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")') then return refs;end if;
 if jsonb_typeof(p_doc->'pages') is distinct from 'array' or jsonb_array_length(p_doc->'pages')>12 then raise exception 'Invalid page list' using errcode='22023';end if;
 for pg in select value from jsonb_array_elements(p_doc->'pages') loop
  if not jsonb_path_exists(pg,'$.blocks[*] ? (@.type == "draft-playlist")') then continue;end if;
  if pg->>'mode' is distinct from 'video' or coalesce(pg->>'id','')!~re or jsonb_typeof(pg->'blocks') is distinct from 'array' or jsonb_array_length(pg->'blocks')>30 then raise exception 'Invalid typed playlist page' using errcode='22023';end if;
  if (select count(*) from jsonb_array_elements(p_doc->'pages') x where x->>'id'=pg->>'id')<>1 then raise exception 'Duplicate page identity' using errcode='22023';end if;
  for b in select value from jsonb_array_elements(pg->'blocks') loop
   if b->>'type' is distinct from 'draft-playlist' then continue;end if;
   if jsonb_typeof(b) is distinct from 'object' or (select count(*) from jsonb_object_keys(b))<>3 or coalesce(b->>'id','')!~re or coalesce(b->>'sourceId','')!~re then raise exception 'Invalid typed playlist block' using errcode='22023';end if;
   if (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'id'=b->>'id')<>1 or (select count(*) from jsonb_array_elements(pg->'blocks') x where x->>'type'='draft-playlist' and x->>'sourceId'=b->>'sourceId')<>1 then raise exception 'Duplicate typed playlist block' using errcode='22023';end if;
   refs:=refs||jsonb_build_array(jsonb_build_object('pageId',pg->>'id','blockId',b->>'id','draftId',b->>'sourceId'));
  end loop;
 end loop;
 return refs;
end $function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.record_refs(p_scope text, p_reference uuid, p_owner uuid, p_doc jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b jsonb; k text; id_text text;
begin
 if p_scope not in ('draft','release') or p_reference is null or p_owner is null then raise exception 'Invalid reference' using errcode='22023'; end if;
 delete from public.sb_v11_group_placements where scope=p_scope and reference_id=p_reference and owner_id=p_owner;
 for b in select value from pg_catalog.jsonb_path_query(p_doc,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")') value loop
  k:=case b->>'type' when 'draft-channel' then 'channel' when 'draft-collection' then 'collection' else null end;
  id_text:=b->>'sourceId';
  if k is null or id_text is null or id_text!~'^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' then raise exception 'Invalid creator group reference' using errcode='22023'; end if;
  insert into public.sb_v11_group_placements(scope,reference_id,owner_id,group_id,kind)
   values(p_scope,p_reference,p_owner,id_text::uuid,k) on conflict (scope,reference_id,group_id) do nothing;
  -- Even a duplicate cannot refer to the wrong kind: check exact registry value.
  if not exists(select 1 from public.sb_v11_group_placements r where r.scope=p_scope and r.reference_id=p_reference and r.owner_id=p_owner and r.group_id=id_text::uuid and r.kind=k) then raise exception 'Conflicting creator group reference' using errcode='23503'; end if;
 end loop;
end;
$function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.hold_private_video_release()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source';end if;
 -- The existing BEFORE insert trigger now verifies exact saved scope and locks
 -- sources. validate_frozen_release independently compares the complete manifest
 -- and hash. Existing immutable UPDATE protection remains in both triggers.
 if TG_OP<>'INSERT' then raise exception 'Frozen direct video release cannot change' using errcode='23514';end if;
 perform 1 from public.sb_profiles p where p.id=new.owner_id and p.account_status='active' and (p.role='admin' or p.admin_level='owner') for share;
 if not found then raise exception 'Private release owner inactive' using errcode='42501';end if;
 perform 1 from public.sb_site_pages s where s.id=new.site_id and s.owner_id=new.owner_id and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||new.owner_id::text and s.v11_revision=new.revision and s.settings_json=new.snapshot for share;
 if not found or not sb_v11_group_guard.lock_direct_release_sources(new.owner_id,new.snapshot) then raise exception 'Private release source or saved scope unavailable' using errcode='42501';end if;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.sync_mixed_playlist_frozen_release()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
end $function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.sync_release()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger source'; end if;
 if TG_OP in ('UPDATE','DELETE') then
  delete from public.sb_v11_group_placements where scope='release' and reference_id=old.id and owner_id=old.owner_id;
 end if;
 if TG_OP in ('UPDATE','INSERT') then
  if not exists(select 1 from public.sb_site_pages p where p.id=new.site_id and p.owner_id=new.owner_id and p.page_type='v11_account_draft' and p.status='draft' and p.slug='v11-account-draft-'||new.owner_id::text) then raise exception 'Invalid private release' using errcode='42501'; end if;
  perform sb_v11_group_guard.record_refs('release',new.id,new.owner_id,new.snapshot);
 end if;
 return null;
end;
$function$
;
CREATE OR REPLACE FUNCTION sb_v11_group_guard.pristine_retired_dependency_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare doc jsonb:=to_jsonb(new);s uuid; retired boolean;
begin
 if tg_table_schema<>'public' or tg_nargs<>2 then raise exception 'Invalid private fence';end if;
 if tg_argv[1]='draft' and doc->>'scope' is distinct from 'draft' then return new;end if;
 if tg_argv[1]='form' and doc->>'v11_request_id' is null then return new;end if;
 s:=(doc->>tg_argv[0])::uuid;if s is null then return new;end if;
 select (p.page_type='v11_account_retired' or p.slug like 'v11-account-draft-retired-%') into retired from public.sb_site_pages p where p.id=s for share;
 if retired is true then raise exception 'Retired private website cannot receive new dependencies' using errcode='23514';end if;
 return new;
end$function$
;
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
$function$
;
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
 if not sb_v11_group_guard.lock_direct_release_sources(p_owner,draft) then return 0;end if;
 manifest:=sb_v11_group_guard.build_release_manifest(p_owner,draft);if manifest is null then return 0; end if;
 manifest_key:=sb_v11_group_guard.release_manifest_key(manifest);
 select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c where c.owner_id=p_owner and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=manifest_key;
 if found then return case when existing.snapshot=draft and coalesce(existing.group_manifest,'{"version":1,"groups":[]}'::jsonb)=manifest then 1 else 0 end; end if;
 if (select pg_catalog.count(*) from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site)>=5 then return 0; end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_id,p_owner,p_site,p_revision,draft,manifest,manifest_key);
 return 1;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_discard_release_candidate(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE n integer;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_id IS NULL THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE; IF NOT FOUND THEN RETURN 0; END IF;
 DELETE FROM public.sb_v11_release_candidates WHERE owner_id=p_owner AND site_id=p_site AND id=p_id;
 GET DIAGNOSTICS n=ROW_COUNT;RETURN n;
END;
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_saved_release_draft(p_owner uuid, p_site uuid, p_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select pg_catalog.jsonb_build_object('revision',c.revision,'snapshot',c.snapshot)
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner
 and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner')
 and pg_catalog.jsonb_typeof(c.snapshot)='object' and pg_catalog.octet_length(c.snapshot::text)<=512000;
$function$
;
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
$function$
;
CREATE OR REPLACE FUNCTION public.sb_v11_restore_design_preflight(p_owner uuid, p_site uuid, p_candidate uuid, p_expected bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare current_doc jsonb; saved_design jsonb; next_doc jsonb; actual bigint; target_rev bigint; current_manifest jsonb; current_key text; slots integer; existing record; result text;
begin
 if p_owner is null or p_site is null or p_candidate is null or p_expected is null or p_expected<1 or p_expected>=9007199254740990 then return null; end if;
 select s.settings_json,s.v11_revision,c.snapshot->'design',c.revision into current_doc,actual,saved_design,target_rev
 from public.sb_site_pages s join public.sb_v11_release_candidates c on c.site_id=s.id and c.owner_id=s.owner_id
 join public.sb_profiles p on p.id=s.owner_id
 where c.id=p_candidate and s.id=p_site and s.owner_id=p_owner and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner');
 if not found or actual is distinct from p_expected then return null; end if;
 if pg_catalog.jsonb_typeof(current_doc->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(saved_design) is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design) k) is distinct from array['brand','description','nav','theme','title']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'theme') is distinct from 'object'
 or pg_catalog.jsonb_typeof(saved_design->'brand') is distinct from 'object' then return null; end if;
 if (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'theme') k) is distinct from array['background','menu','menuText','text']::text[]
 or (select array_agg(k order by k) from pg_catalog.jsonb_object_keys(saved_design->'brand') k) is distinct from array['footer','header','logo']::text[]
 or pg_catalog.jsonb_typeof(saved_design->'title') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'description') is distinct from 'string'
 or pg_catalog.jsonb_typeof(saved_design->'nav') is distinct from 'string'
 or saved_design->>'nav' not in ('top','top-center','top-right','left','right')
 or pg_catalog.char_length(saved_design->>'title') not between 1 and 80
 or pg_catalog.char_length(saved_design->>'description') not between 1 and 300
 or pg_catalog.btrim(saved_design->>'title') is distinct from saved_design->>'title'
 or pg_catalog.btrim(saved_design->>'description') is distinct from saved_design->>'description'
 or saved_design->>'title' ~ '[[:cntrl:]]' or saved_design->>'description' ~ '[[:cntrl:]]'
 or exists(select from pg_catalog.jsonb_each(saved_design->'theme') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string' or e.value#>>'{}' !~ '^#[0-9A-Fa-f]{6}$')
 or exists(select from pg_catalog.jsonb_each(saved_design->'brand') e where pg_catalog.jsonb_typeof(e.value) is distinct from 'string')
 or pg_catalog.char_length(saved_design->'brand'->>'header')>72 or pg_catalog.char_length(saved_design->'brand'->>'footer')>150
 or pg_catalog.btrim(saved_design->'brand'->>'header') is distinct from saved_design->'brand'->>'header'
 or pg_catalog.btrim(saved_design->'brand'->>'footer') is distinct from saved_design->'brand'->>'footer'
 or saved_design->'brand'->>'header' ~ '[[:cntrl:]]' or saved_design->'brand'->>'footer' ~ '[[:cntrl:]]'
 or pg_catalog.char_length(saved_design->'brand'->>'logo')>120000
 or (saved_design->'brand'->>'logo'<>'' and saved_design->'brand'->>'logo' !~ '^data:image/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$')
 then return null; end if;
 select pg_catalog.count(*) into slots from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site;
 if slots<1 or slots>5 then return null; end if;
 if current_doc->'design'=saved_design then result:='unchanged';
 else
  next_doc:=pg_catalog.jsonb_set(current_doc,'{design}',saved_design,false);
  if pg_catalog.octet_length(next_doc::text)>180000 then result:='draft-too-large';
  elsif pg_catalog.jsonb_typeof(current_doc->'pages') is distinct from 'array' then result:='no-backup';
  elsif pg_catalog.jsonb_array_length(current_doc->'pages')=0 or pg_catalog.octet_length(current_doc::text)>180000 then result:='no-backup';
  else
   current_manifest:=sb_v11_group_guard.build_release_manifest(p_owner,current_doc);
   if current_manifest is null then result:='media-unavailable';
   else
    current_key:=sb_v11_group_guard.release_manifest_key(current_manifest);
    select c.snapshot,c.group_manifest into existing from public.sb_v11_release_candidates c
    where c.owner_id=p_owner and c.site_id=p_site and c.revision=actual and c.group_manifest_key=current_key;
    if found then result:=case when existing.snapshot=current_doc and existing.group_manifest=current_manifest then 'matching-backup' else 'backup-conflict' end;
    elsif slots=5 then result:='slots-full';
    else result:='new-backup-slot'; end if;
   end if;
  end if;
 end if;
 return pg_catalog.jsonb_build_object('revision',actual,'savedRevision',target_rev,'slots',slots,'status',result,'restoreEnabled',false);
end $function$
;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_capture_release_candidate') is distinct from '4ae09de884aca4fa4f877d30afe7bfbe' then raise exception 'Deployed definition mismatch: sb_v11_capture_release_candidate';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_check_release_candidate') is distinct from '3e9b2e4a1a7c71b7e13ddb8fc631f850' then raise exception 'Deployed definition mismatch: sb_v11_check_release_candidate';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_discard_release_candidate') is distinct from '3212ed839941c724e1a431ed26e94e33' then raise exception 'Deployed definition mismatch: sb_v11_discard_release_candidate';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_restore_design_preflight') is distinct from '7b1edf6a12dfd8fa5637c2d1e47ef717' then raise exception 'Deployed definition mismatch: sb_v11_restore_design_preflight';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_saved_release_draft') is distinct from 'e210fae6f3a98f119c01a3fc8e3d4efb' then raise exception 'Deployed definition mismatch: sb_v11_saved_release_draft';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='hold_private_video_release') is distinct from 'd211d7f6125efb4d320a18423f5a2de7' then raise exception 'Deployed definition mismatch: hold_private_video_release';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='mixed_playlist_refs') is distinct from '84dfcaf1ae6d9f73949d4fe40a5aa738' then raise exception 'Deployed definition mismatch: mixed_playlist_refs';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='pristine_retired_dependency_guard') is distinct from '170fabde68aa0293dbaf66d8f02c6e92' then raise exception 'Deployed definition mismatch: pristine_retired_dependency_guard';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='record_refs') is distinct from '181e386946cea1d8f7ba0405f6ff3091' then raise exception 'Deployed definition mismatch: record_refs';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_mixed_playlist_frozen_release') is distinct from '400dbe2edd85d6daaeeca0842c52efd7' then raise exception 'Deployed definition mismatch: sync_mixed_playlist_frozen_release';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_release') is distinct from '17f1b63bf1d98c7b866a862fe0a7ce9b' then raise exception 'Deployed definition mismatch: sync_release';end if;end$$;
do $$begin if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='validate_frozen_release') is distinct from '2f2d667c3e94d3237220777e0f592ed7' then raise exception 'Deployed definition mismatch: validate_frozen_release';end if;end$$;
revoke all on all functions in schema sb_v11_group_guard from public,anon,authenticated,service_role;
revoke all on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) from public,anon,authenticated,service_role;grant execute on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) to service_role;
revoke all on function public.sb_v11_check_release_candidate(uuid,uuid,uuid) from public,anon,authenticated,service_role;grant execute on function public.sb_v11_check_release_candidate(uuid,uuid,uuid) to service_role;
revoke all on function public.sb_v11_discard_release_candidate(uuid,uuid,uuid) from public,anon,authenticated,service_role;grant execute on function public.sb_v11_discard_release_candidate(uuid,uuid,uuid) to service_role;
revoke all on function public.sb_v11_restore_design_preflight(uuid,uuid,uuid,bigint) from public,anon,authenticated,service_role;grant execute on function public.sb_v11_restore_design_preflight(uuid,uuid,uuid,bigint) to service_role;
revoke all on function public.sb_v11_saved_release_draft(uuid,uuid,uuid) from public,anon,authenticated,service_role;grant execute on function public.sb_v11_saved_release_draft(uuid,uuid,uuid) to service_role;
create trigger sb_v11_group_guard_release_delete after delete on public.sb_v11_release_candidates for each row when (jsonb_path_exists(old.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")')) execute function sb_v11_group_guard.sync_release();
create trigger sb_v11_group_guard_release_insert after insert on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")')) execute function sb_v11_group_guard.sync_release();
create trigger sb_v11_group_guard_release_update after update of snapshot,owner_id,site_id on public.sb_v11_release_candidates for each row when (jsonb_path_exists(old.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")') or jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")')) execute function sb_v11_group_guard.sync_release();
create trigger sb_v11_mixed_playlist_frozen_release_delete after delete on public.sb_v11_release_candidates for each row when (jsonb_path_exists(old.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_frozen_release();
create trigger sb_v11_mixed_playlist_frozen_release_insert after insert on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-playlist")')) execute function sb_v11_group_guard.sync_mixed_playlist_frozen_release();
create trigger sb_v11_private_video_release_hold_insert before insert on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
create trigger sb_v11_private_video_release_hold_update before update of snapshot on public.sb_v11_release_candidates for each row when (jsonb_path_exists(new.snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-video")')) execute function sb_v11_group_guard.hold_private_video_release();
create trigger sb_v11_pristine_retired_dependency_guard before insert or update of site_id on public.sb_v11_release_candidates for each row execute function sb_v11_group_guard.pristine_retired_dependency_guard('site_id','normal');
create trigger sb_v11_release_frozen_manifest before insert or update on public.sb_v11_release_candidates for each row execute function sb_v11_group_guard.validate_frozen_release();

