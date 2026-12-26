-- Read-only per-member readiness. No role, invitation, access or payment changes.
begin;
create function public.sb_v11_read_member_review_readiness(p_owner uuid,p_site uuid,p_membership uuid,p_revision bigint)
returns jsonb language sql stable security definer set search_path='' as $$
 with scope as (
 select m.id,m.revision,m.draft_status,p.account_status as member_status,p.can_submit
 from public.sb_v11_creator_memberships m
 join public.sb_site_pages s on s.id=m.site_id and s.owner_id=m.owner_id
 join public.sb_profiles o on o.id=m.owner_id
 left join public.sb_profiles p on p.id=m.member_id
 where m.id=p_membership and m.revision=p_revision and m.owner_id=p_owner and m.site_id=p_site
 and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||p_owner::text
 and o.account_status='active' and (o.role='admin' or o.admin_level='owner')
 ), destinations as (
 select c.id,c.name
 from scope m join public.sb_v11_review_site_bindings b on b.owner_id=p_owner and b.site_id=p_site and b.bind_intent
 join public.sb_channels c on c.id=b.channel_id and c.owner_id=p_owner
 join public.sb_v11_review_destination_drafts d on d.owner_id=p_owner and d.channel_id=c.id and d.accept_private_intent
 order by c.id limit 101
 ), prepared as (
 select count(*) count,coalesce(jsonb_agg(jsonb_build_object('id',id,'title',name) order by id),'[]'::jsonb) channels,
 coalesce(bool_and(name is not null and char_length(name) between 1 and 200 and name!~'[[:cntrl:]]'),true) valid from destinations
 )
 select case when prepared.count<=100 and prepared.valid then jsonb_build_object(
 'siteId',p_site,'membershipId',scope.id,'membershipRevision',scope.revision,
 'draftActive',scope.draft_status='Active','accountActive',coalesce(scope.member_status='active',false),
 'submissionFlag',coalesce(scope.member_status='active' and scope.can_submit is true,false),
 'destinations',prepared.channels,'memberIntakeEnabled',false,'reviewerAccessEnabled',false)
 else null end
 from scope cross join prepared;
$$;
revoke all on function public.sb_v11_read_member_review_readiness(uuid,uuid,uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_member_review_readiness(uuid,uuid,uuid,bigint) to service_role;
commit;
