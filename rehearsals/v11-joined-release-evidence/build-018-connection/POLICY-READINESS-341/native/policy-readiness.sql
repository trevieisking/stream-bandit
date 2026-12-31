-- Exact current owned private website policy inventory; no body or publication authority.
begin;
do $$begin
 if (select md5(prosrc) from pg_proc where oid='public.sb_v11_own_site_policy_drafts(uuid)'::regprocedure) is distinct from '00ecd04a2b2a713eb2b05cf23c579076' or
 to_regclass('public.sb_v11_creator_site_policy_drafts') is null then raise exception 'Exact policy prerequisite changed';end if;
end$$;
create function public.sb_v11_own_site_policy_readiness(p_site uuid,p_revision bigint)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('siteId',s.id,'revision',s.v11_revision,'legalReviewRequired',true,'publishEnabled',false,'policies',
   (select jsonb_agg(jsonb_build_object('slug',k.slug,'status',coalesce(d.status,'missing'),'revision',coalesce(d.revision,0)) order by k.ord)
    from unnest(array['terms','privacy','cookies','copyright','refunds','community','contact']) with ordinality k(slug,ord)
    left join public.sb_v11_creator_site_policy_drafts d on d.site_id=s.id and d.owner_id=s.owner_id and d.slug=k.slug))
 from public.sb_site_pages s
 where p_site is not null and p_revision between 1 and 9007199254740990
 and s.id=p_site and s.v11_revision=p_revision and s.owner_id=(select auth.uid())
 and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||s.owner_id::text
 and (select auth.jwt()->>'is_anonymous')='false' and (select public.sb_is_owner()) is true
 and exists(select 1 from public.sb_profiles a where a.id=s.owner_id and a.account_status='active');
$$;
revoke all on function public.sb_v11_own_site_policy_readiness(uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_policy_readiness(uuid,bigint) to authenticated;
commit;
