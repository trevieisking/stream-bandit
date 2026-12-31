-- Keep every approved draft editable. Until a fixed ordered title manifest exists,
-- forbid capturing independently mutable private groups as immutable candidates.
alter table public.sb_v11_release_candidates
 add constraint sb_v11_release_requires_fixed_private_group_manifest
 check (not pg_catalog.jsonb_path_exists(snapshot,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")'));

create or replace function public.sb_v11_capture_release_candidate(p_owner uuid,p_site uuid,p_revision bigint,p_id uuid)
returns integer language plpgsql security definer set search_path='' as $function$
declare draft jsonb; actual bigint;
begin
 if p_owner is null or p_site is null or p_id is null or p_revision is null or p_revision<1 then return 0; end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update; if not found then return 0; end if;
 select settings_json,v11_revision into draft,actual from public.sb_site_pages where id=p_site and owner_id=p_owner and status='draft' and page_type='v11_account_draft' and slug='v11-account-draft-'||p_owner::text for update;
 if not found or actual is distinct from p_revision or draft is null or pg_catalog.jsonb_typeof(draft->'design') is distinct from 'object' or pg_catalog.jsonb_typeof(draft->'pages') is distinct from 'array' then return 0; end if;
 if pg_catalog.jsonb_array_length(draft->'pages')=0 or pg_catalog.octet_length(draft::text)>180000 then return 0; end if;
 if pg_catalog.jsonb_path_exists(draft,'$.pages[*].blocks[*] ? (@.type == "draft-channel" || @.type == "draft-collection")') then return 0; end if;
 if exists(select 1 from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site and revision=p_revision) then return 1; end if;
 if (select pg_catalog.count(*) from public.sb_v11_release_candidates where owner_id=p_owner and site_id=p_site)>=5 then return 0; end if;
 insert into public.sb_v11_release_candidates(id,owner_id,site_id,revision,snapshot) values(p_id,p_owner,p_site,p_revision,draft);
 return 1;
end;
$function$;
-- Preserve the exact existing execute ACL (service-role-only, besides the owner).
revoke all on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) from public,anon,authenticated;
grant execute on function public.sb_v11_capture_release_candidate(uuid,uuid,bigint,uuid) to service_role;
