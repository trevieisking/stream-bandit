-- Exact owner-only read-only report for standalone or copied PRIVATE V11 playlist draft.
-- Both source tables are intentionally inaccessible to authenticated clients,
-- so this bounded definer uses only the existing active-owner predicate.
-- This does not read the parent, title metadata, change access or authorize discard.
create function public.sb_v11_own_private_playlist_impact(p_draft uuid,p_revision bigint)
returns jsonb language sql stable security definer set search_path='' as $$
 select pg_catalog.jsonb_build_object(
   'draftId',d.id,'revision',d.revision,'isCopy',d.legacy_playlist_id is not null,
   'titleLinks',pg_catalog.cardinality(d.ordered_ids),
   'draftWebsites',(select pg_catalog.count(*) from public.sb_v11_private_playlist_placements p where p.draft_id=d.id and p.owner_id=d.owner_id and p.scope='draft'),
   'savedReleaseCopies',(select pg_catalog.count(*) from public.sb_v11_private_playlist_placements p where p.draft_id=d.id and p.owner_id=d.owner_id and p.scope='release')
 )
 from public.sb_v11_private_playlist_drafts d
 where p_draft is not null and p_revision between 1 and 9007199254740990
 and d.id=p_draft and d.revision=p_revision and d.owner_id=(select auth.uid())
 and (select auth.jwt()->>'is_anonymous')='false' and (select public.sb_is_owner()) is true
 and exists(select 1 from public.sb_profiles a where a.id=d.owner_id and a.account_status='active')
 and pg_catalog.cardinality(d.ordered_ids) between 0 and 50
 and coalesce(pg_catalog.array_ndims(d.ordered_ids),1)=1
 and (select pg_catalog.count(distinct t) from pg_catalog.unnest(d.ordered_ids) t)=pg_catalog.cardinality(d.ordered_ids)
$$;
revoke all on function public.sb_v11_own_private_playlist_impact(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_private_playlist_impact(uuid,bigint) to authenticated;
