-- Extend only the private V11 candidate store. Existing legacy candidate identity is retained.
alter table public.sb_v11_release_candidates add column group_manifest jsonb;
alter table public.sb_v11_release_candidates add column group_manifest_key text not null default 'legacy-empty';
alter table public.sb_v11_release_candidates add constraint sb_v11_release_manifest_shape
check (
 (group_manifest is null and group_manifest_key='legacy-empty' and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
 or (group_manifest is not null and pg_catalog.jsonb_typeof(group_manifest)='object'
  and group_manifest->'version'='1'::jsonb and pg_catalog.jsonb_typeof(group_manifest->'groups')='array'
  and pg_catalog.octet_length(group_manifest::text)<=180000
  and ((pg_catalog.jsonb_array_length(group_manifest->'groups')=0 and group_manifest_key='legacy-empty'
        and not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))
       or (pg_catalog.jsonb_array_length(group_manifest->'groups')>0 and group_manifest_key~'^[0-9a-f]{64}$'
        and pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'))))
);
-- New uniqueness established before the old narrower identity is removed.
alter table public.sb_v11_release_candidates add constraint sb_v11_release_unique_manifest unique(owner_id,site_id,revision,group_manifest_key);
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_candidates_owner_id_site_id_revision_key;

create function sb_v11_group_guard.release_manifest_key(p_manifest jsonb)
returns text language sql immutable strict security invoker set search_path='' as $$
 select case when pg_catalog.jsonb_array_length(p_manifest->'groups')=0 then 'legacy-empty'
 else pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(p_manifest::text,'UTF8')),'hex') end;
$$;
revoke all on function sb_v11_group_guard.release_manifest_key(jsonb) from public,anon,authenticated,service_role;

create function sb_v11_group_guard.validate_frozen_release()
returns trigger language plpgsql security invoker set search_path='' as $$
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
$$;
revoke all on function sb_v11_group_guard.validate_frozen_release() from public,anon,authenticated,service_role;
create trigger sb_v11_release_frozen_manifest before insert or update on public.sb_v11_release_candidates for each row execute function sb_v11_group_guard.validate_frozen_release();

create or replace function public.sb_v11_capture_release_candidate(p_owner uuid,p_site uuid,p_revision bigint,p_id uuid)
returns integer language plpgsql security definer set search_path='' as $function$
declare draft jsonb; actual bigint; manifest jsonb; manifest_key text; existing record;
begin
 if p_owner is null or p_site is null or p_id is null or p_revision is null or p_revision<1 then return 0; end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner'); if not found then return 0; end if;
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

create or replace function public.sb_v11_check_release_candidate(p_owner uuid,p_site uuid,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $function$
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
revoke all on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) from public,anon,authenticated;
revoke all on function public.sb_v11_check_release_candidate(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) to service_role;
grant execute on function public.sb_v11_check_release_candidate(uuid,uuid,uuid) to service_role;
-- Only after new validation and immutability mechanisms exist, replace the temporary hold.
alter table public.sb_v11_release_candidates drop constraint sb_v11_release_requires_fixed_private_group_manifest;
