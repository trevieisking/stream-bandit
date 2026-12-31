-- Owner-only read-only dependency summary for one exact V11 private channel / collection.
-- Reuses the existing RLS-protected restrictive-FK registry. Counts distinct
-- registered draft sites and saved release copies, NOT block occurrences.
-- No title names, site IDs, release IDs, access changes or removal authorization.
create function public.sb_v11_own_private_group_impact(p_kind text,p_group uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
 select pg_catalog.jsonb_build_object(
  'groupId',g.id,'kind',g.kind,
  'titleLinks',(select pg_catalog.count(*) from public.sb_v11_creator_group_titles t where t.group_id=g.id and t.owner_id=g.owner_id),
  'draftWebsites',(select pg_catalog.count(*) from public.sb_v11_group_placements p where p.group_id=g.id and p.owner_id=g.owner_id and p.kind=g.kind and p.scope='draft'),
  'savedReleaseCopies',(select pg_catalog.count(*) from public.sb_v11_group_placements p where p.group_id=g.id and p.owner_id=g.owner_id and p.kind=g.kind and p.scope='release')
 )
 from public.sb_v11_creator_groups g
 where p_kind in ('channel','collection') and p_group is not null and g.id=p_group and g.kind=p_kind
 and g.owner_id=(select auth.uid()) and (select auth.jwt()->>'is_anonymous')='false'
 and (select public.sb_is_owner()) is true
 and exists(select 1 from public.sb_profiles a where a.id=g.owner_id and a.account_status='active')
$$;
revoke all on function public.sb_v11_own_private_group_impact(text,uuid) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_private_group_impact(text,uuid) to authenticated;
