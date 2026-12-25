-- Read only, exact owner/site/candidate, no state or publication change.
create function public.sb_v11_saved_release_draft(p_owner uuid,p_site uuid,p_id uuid)
returns jsonb language sql stable security definer set search_path='' as $$
 select pg_catalog.jsonb_build_object('revision',c.revision,'snapshot',c.snapshot)
 from public.sb_v11_release_candidates c
 join public.sb_site_pages s on s.id=c.site_id and s.owner_id=c.owner_id
 join public.sb_profiles p on p.id=c.owner_id
 where c.id=p_id and c.site_id=p_site and c.owner_id=p_owner
 and s.status='draft' and s.page_type='v11_account_draft' and s.slug='v11-account-draft-'||p_owner::text
 and p.account_status='active' and (p.role='admin' or p.admin_level='owner')
 and pg_catalog.jsonb_typeof(c.snapshot)='object' and pg_catalog.octet_length(c.snapshot::text)<=512000;
$$;
revoke all on function public.sb_v11_saved_release_draft(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_saved_release_draft(uuid,uuid,uuid) to service_role;
