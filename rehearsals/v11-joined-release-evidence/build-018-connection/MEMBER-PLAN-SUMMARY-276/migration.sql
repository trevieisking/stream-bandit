-- Read only: project exact private plan proposals onto the selected membership page.
begin;
create function public.sb_v11_read_member_plan_summaries(p_owner uuid,p_site uuid,p_memberships uuid[])
returns jsonb language sql stable security definer set search_path='' as $$
 with scope as (
 select s.id from public.sb_site_pages s join public.sb_profiles p on p.id=s.owner_id
 where s.id=p_site and s.owner_id=p_owner and s.status='draft' and s.page_type='v11_account_draft'
 and s.slug='v11-account-draft-'||p_owner::text and p.account_status='active' and (p.role='admin' or p.admin_level='owner')
 and cardinality(p_memberships) between 1 and 25 and array_ndims(p_memberships)=1
 and (select count(distinct i) from unnest(p_memberships) i)=cardinality(p_memberships)
 ), found as (
 select m.id, m.revision membership_revision, coalesce(c.revision,0) catalogue_revision, coalesce(d.revision,0) plan_revision,d.quote
 from scope s join public.sb_v11_creator_memberships m on m.site_id=s.id and m.owner_id=p_owner
 left join public.sb_v11_creator_subscription_drafts c on c.owner_id=p_owner and c.site_id=s.id
 left join public.sb_v11_creator_member_plan_drafts d on d.membership_id=m.id and d.site_id=s.id and d.owner_id=p_owner
 where m.id=any(p_memberships)
 )
 select case when count(*)=cardinality(p_memberships) then jsonb_agg(jsonb_build_object(
 'membershipId',id,'membershipRevision',membership_revision,'catalogueRevision',catalogue_revision,'planRevision',plan_revision,'quote',quote,
 'stale',coalesce(quote is not null and (quote->>'membershipRevision' is distinct from membership_revision::text or quote->>'catalogueRevision' is distinct from catalogue_revision::text or (quote->'offer'->>'end' is not null and quote->'offer'->>'end'<to_char(timezone('Europe/London',now())::date,'YYYY-MM-DD'))),false)) order by id) else null end from found;
$$;
revoke all on function public.sb_v11_read_member_plan_summaries(uuid,uuid,uuid[]) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_member_plan_summaries(uuid,uuid,uuid[]) to service_role;
commit;
