-- SB729 LOCAL ONLY. Do not apply against actual database until independent approval and all consumers/browser checks.
begin;
do $$begin
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_capture_release_candidate') is distinct from '4ae09de884aca4fa4f877d30afe7bfbe' then raise exception 'Existing candidate contract changed: sb_v11_capture_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_check_release_candidate') is distinct from '3e9b2e4a1a7c71b7e13ddb8fc631f850' then raise exception 'Existing candidate contract changed: sb_v11_check_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_discard_release_candidate') is distinct from '3212ed839941c724e1a431ed26e94e33' then raise exception 'Existing candidate contract changed: sb_v11_discard_release_candidate';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_restore_design_preflight') is distinct from '7b1edf6a12dfd8fa5637c2d1e47ef717' then raise exception 'Existing candidate contract changed: sb_v11_restore_design_preflight';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='sb_v11_saved_release_draft') is distinct from 'e210fae6f3a98f119c01a3fc8e3d4efb' then raise exception 'Existing candidate contract changed: sb_v11_saved_release_draft';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='hold_private_video_release') is distinct from 'd211d7f6125efb4d320a18423f5a2de7' then raise exception 'Existing candidate contract changed: hold_private_video_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='pristine_retired_dependency_guard') is distinct from '170fabde68aa0293dbaf66d8f02c6e92' then raise exception 'Existing candidate contract changed: pristine_retired_dependency_guard';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_mixed_playlist_frozen_release') is distinct from '400dbe2edd85d6daaeeca0842c52efd7' then raise exception 'Existing candidate contract changed: sync_mixed_playlist_frozen_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='sync_release') is distinct from '17f1b63bf1d98c7b866a862fe0a7ce9b' then raise exception 'Existing candidate contract changed: sync_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_group_guard' and p.proname='validate_frozen_release') is distinct from '2f2d667c3e94d3237220777e0f592ed7' then raise exception 'Existing candidate contract changed: validate_frozen_release';end if;
if (select md5(pg_get_functiondef(p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='sb_v11_external_private' and p.proname='hold_studio_mixed_capture') is distinct from 'be4b31c1ef133127cd74ad809b407954' then raise exception 'Existing candidate contract changed: hold_studio_mixed_capture';end if;
end$$;
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape_v6 check((((((group_manifest IS NULL) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((group_manifest IS NOT NULL) AND (jsonb_typeof(group_manifest) = 'object'::text) AND ((group_manifest -> 'version'::text) = '1'::jsonb) AND (jsonb_typeof((group_manifest -> 'groups'::text)) = 'array'::text) AND (octet_length((group_manifest)::text) <= 180000) AND (((jsonb_array_length((group_manifest -> 'groups'::text)) = 0) AND (group_manifest_key = 'legacy-empty'::text) AND (NOT jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video")'::jsonpath))) OR ((jsonb_array_length((group_manifest -> 'groups'::text)) > 0) AND (group_manifest_key ~ '^[0-9a-f]{64}$'::text) AND jsonb_path_exists(snapshot, '$."pages"[*]."blocks"[*]?(((((((@."type" == "draft-channel" || @."type" == "draft-collection") || @."type" == "draft-playlist") || @."type" == "draft-video") || @."type" == "video") || @."type" == "playlist") || @."type" == "channel") || @."type" == "collection")'::jsonpath))))))) or ((
 jsonb_typeof(group_manifest)='object' and group_manifest->'version'='2'::jsonb and jsonb_typeof(group_manifest->'groups')='array'
 and group_manifest->>'audience'='owner-only' and group_manifest->>'publication'='held'
 and jsonb_typeof(group_manifest->'mixed')='object' and group_manifest->'mixed'->>'siteId'=site_id::text
 and group_manifest->'mixed'->'siteRevision'=to_jsonb(revision)
 and group_manifest->'mixed'->>'designSha'=encode(sha256(convert_to(snapshot::text,'UTF8')),'hex')
 and group_manifest->>'mixedManifestKey'=encode(sha256(convert_to((group_manifest->'mixed')::text,'UTF8')),'hex')
 and octet_length(group_manifest::text)<=180000 and group_manifest_key=encode(sha256(convert_to(group_manifest::text,'UTF8')),'hex')
 ) is true));
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_manifest_shape_v5;
CREATE OR REPLACE FUNCTION sb_v11_external_private.hold_studio_mixed_capture()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 if TG_TABLE_SCHEMA<>'public' or TG_TABLE_NAME<>'sb_v11_release_candidates' then raise exception 'Invalid trigger scope';end if;
 -- Existing release capture already holds owner 11. Direct service insertion must serialize too.
 if new.owner_id is null or new.site_id is null or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture scope' using errcode='42501';end if;
 if TG_OP='UPDATE' and old.owner_id is distinct from new.owner_id then
  perform pg_advisory_xact_lock(hashtextextended(least(old.owner_id::text,new.owner_id::text),11));perform pg_advisory_xact_lock(hashtextextended(greatest(old.owner_id::text,new.owner_id::text),11));
 else perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text,11));end if;
 if new.group_manifest->'version'='2'::jsonb then
  if TG_OP<>'INSERT' or auth.uid() is distinct from new.owner_id or auth.jwt()->>'role' is distinct from 'authenticated' or auth.jwt()->>'is_anonymous' is distinct from 'false' then raise exception 'Exact mixed candidate requires current owner' using errcode='42501';end if;
  if not exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Mixed placement unavailable' using errcode='42501';end if;
  return new;
 end if;
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=new.owner_id and x.site_id=new.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 if TG_OP='UPDATE' then
  if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=old.owner_id and x.site_id=old.site_id and x.active) then raise exception 'Private mixed placement release capture unavailable' using errcode='42501';end if;
 end if;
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
 if new.group_manifest->'version'='2'::jsonb then
  if auth.uid() is distinct from new.owner_id or auth.jwt()->>'role' is distinct from 'authenticated' or auth.jwt()->>'is_anonymous' is distinct from 'false' then raise exception 'Mixed owner scope unavailable' using errcode='42501';end if;
  actual:=sb_v11_external_private.prepare_studio_mixed_capture(new.site_id,new.revision,new.group_manifest->'mixed'->>'reviewStamp');
  if actual is null or new.group_manifest is distinct from actual->'manifest' or new.group_manifest_key is distinct from actual->>'manifestKey' or sb_v11_external_private.project_frozen_mixed_labels(new.snapshot,new.group_manifest,new.group_manifest_key) is null then raise exception 'Exact mixed manifest changed; reopen review' using errcode='23514';end if;
  return new;
 end if;
 normal:=coalesce(new.group_manifest,'{"version":1,"groups":[]}'::jsonb);
 actual:=sb_v11_group_guard.build_release_manifest(new.owner_id,new.snapshot);
 if actual is null or normal is distinct from actual or new.group_manifest_key is distinct from sb_v11_group_guard.release_manifest_key(actual) then raise exception 'Group manifest changed; reopen draft' using errcode='23514'; end if;
 return new;
end;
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
 and (c.group_manifest is null or c.group_manifest->'version'='1'::jsonb)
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
 and (c.group_manifest is null or c.group_manifest->'version'='1'::jsonb)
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
 if exists(select 1 from public.sb_v11_release_candidates c where c.id=p_candidate and c.owner_id=p_owner and c.site_id=p_site and c.group_manifest->'version'='2'::jsonb) or exists(select 1 from sb_v11_external_private.studio_mixed_bindings b where b.owner_id=p_owner and b.site_id=p_site and b.active) then return null;end if;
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
 -- An existing V1 duplicate cannot masquerade as a capture of active mixed content.
 if exists(select 1 from sb_v11_external_private.studio_mixed_bindings x where x.owner_id=p_owner and x.site_id=p_site and x.active) then return 0;end if;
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

-- Frozen opaque reference ledger: no source URL, provider token or entitlement.
create table sb_v11_external_private.frozen_candidate_links(
 candidate_id uuid not null references public.sb_v11_release_candidates(id) on delete cascade,
 owner_id uuid not null,page_id uuid not null,block_id uuid not null,position integer not null check(position between 0 and 199),
 source_id uuid not null references sb_v11_external_private.drafts(id) on delete restrict,
 source_revision bigint not null check(source_revision between 1 and 9007199254740990),
 assignment_revision bigint not null check(assignment_revision between 1 and 9007199254740990),
 primary key(candidate_id,page_id,block_id,position),unique(candidate_id,page_id,block_id,source_id)
);
alter table sb_v11_external_private.frozen_candidate_links enable row level security;
revoke all on sb_v11_external_private.frozen_candidate_links from public,anon,authenticated,service_role;
create function sb_v11_external_private.sync_frozen_candidate_links() returns trigger language plpgsql security definer set search_path='' as $$
declare pl jsonb; e jsonb; n int:=0;
begin
 if tg_table_schema<>'public' or tg_table_name<>'sb_v11_release_candidates' or tg_op<>'INSERT' or new.group_manifest->'version' is distinct from '2'::jsonb then raise exception 'Invalid frozen link source';end if;
 for pl in select value from jsonb_array_elements(new.group_manifest->'mixed'->'placements') loop
  for e in select value from jsonb_array_elements(pl->'entries') loop
   if e->'ref'->>'kind'='external' then
    insert into sb_v11_external_private.frozen_candidate_links values(new.id,new.owner_id,(pl->>'pageId')::uuid,(pl->>'blockId')::uuid,(e->>'position')::int,(e->'ref'->>'id')::uuid,(e->'ref'->>'sourceRevision')::bigint,(e->'ref'->>'assignmentRevision')::bigint);
    n:=n+1;
   end if;
  end loop;
 end loop;
 if n>400 then raise exception 'Frozen link limit';end if;
 return null;
end$$;
revoke all on function sb_v11_external_private.sync_frozen_candidate_links() from public,anon,authenticated,service_role;
create trigger sb_v11_frozen_candidate_links_insert after insert on public.sb_v11_release_candidates for each row when(new.group_manifest->'version'='2'::jsonb) execute function sb_v11_external_private.sync_frozen_candidate_links();
-- Authenticated exact capture only. V1 service capture unchanged. The fresh review hash and user confirmation are explicit.
create function sb_v11_external_private.capture_studio_mixed_candidate(p_site uuid,p_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();combined jsonb;draft jsonb;r record;key text;
begin
 if a is null or p_site is null or p_revision is null or p_revision not between 1 and 9007199254740990 or p_candidate is null or p_review_stamp is null or p_review_stamp!~'^[a-f0-9]{64}$' or p_confirm is distinct from true or current_setting('transaction_isolation')<>'read committed' then raise exception 'Invalid capture request' using errcode='22023';end if;
 combined:=sb_v11_external_private.prepare_studio_mixed_capture(p_site,p_revision,p_review_stamp);
 key:=combined->>'manifestKey';
 select x.settings_json into draft from public.sb_site_pages x where x.id=p_site and x.owner_id=a and x.v11_revision=p_revision and x.page_type='v11_account_draft' and x.status='draft' and x.slug='v11-account-draft-'||a::text for share;
 if not found or combined is null or key is null or sb_v11_external_private.project_frozen_mixed_labels(draft,combined->'manifest',key) is null then raise exception 'Capture unavailable' using errcode='42501';end if;
 -- A caller-supplied candidate ID cannot be substituted, re-used with different content, or disclose another owner.
 if exists(select 1 from public.sb_v11_release_candidates c where c.id=p_candidate and (c.owner_id<>a or c.site_id<>p_site or c.revision<>p_revision or c.group_manifest_key<>key)) then raise exception 'Candidate unavailable' using errcode='42501';end if;
 select c.id,c.snapshot,c.group_manifest into r from public.sb_v11_release_candidates c where c.owner_id=a and c.site_id=p_site and c.revision=p_revision and c.group_manifest_key=key for share;
 if found then
  if r.snapshot is distinct from draft or r.group_manifest is distinct from combined->'manifest' then raise exception 'Candidate conflict' using errcode='23505';end if;
  return jsonb_build_object('ok',true,'id',r.id,'revision',p_revision,'version',2,'changed',false,'publishEnabled',false);
 end if;
 if (select count(*) from public.sb_v11_release_candidates c where c.owner_id=a and c.site_id=p_site)>=5 then raise exception 'Five saved copies already exist' using errcode='22023';end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot,group_manifest,group_manifest_key) values(p_candidate,a,p_site,p_revision,draft,combined->'manifest',key);
 return jsonb_build_object('ok',true,'id',p_candidate,'revision',p_revision,'version',2,'changed',true,'publishEnabled',false);
end$$;
revoke all on function sb_v11_external_private.capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function sb_v11_external_private.capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) to authenticated;
create function public.sb_v11_capture_studio_mixed_candidate(p_site uuid,p_revision bigint,p_review_stamp text,p_candidate uuid,p_confirm boolean) returns jsonb language sql security invoker set search_path='' as $$select sb_v11_external_private.capture_studio_mixed_candidate(p_site,p_revision,p_review_stamp,p_candidate,p_confirm)$$;
revoke all on function public.sb_v11_capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_capture_studio_mixed_candidate(uuid,bigint,text,uuid,boolean) to authenticated;
commit;

