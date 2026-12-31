-- Draft-only single proposed review destination, not a role or permission.
begin;
create table public.sb_v11_creator_reviewer_proposals(
 membership_id uuid primary key references public.sb_v11_creator_memberships(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 revision bigint not null check(revision between 1 and 9007199254740990),
 proposal jsonb check(proposal is null or (jsonb_typeof(proposal)='object' and octet_length(proposal::text)<=2000)),
 updated_at timestamptz not null default now()
);
alter table public.sb_v11_creator_reviewer_proposals enable row level security;
revoke all on public.sb_v11_creator_reviewer_proposals from public,anon,authenticated,service_role;
create index sb_v11_creator_reviewer_proposals_scope on public.sb_v11_creator_reviewer_proposals(owner_id,site_id);
create function public.sb_v11_read_reviewer_proposal(p_owner uuid,p_site uuid,p_membership uuid,p_member_revision bigint)
returns jsonb language sql stable security definer set search_path='' as $$
 with ready as (
 select public.sb_v11_read_member_review_readiness(p_owner,p_site,p_membership,p_member_revision) r
 ), choices as (
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'title',c.name,'channelRevision',d.revision,'bindingRevision',b.revision) order by c.id),'[]'::jsonb) items
 from ready cross join lateral jsonb_array_elements(ready.r->'destinations') x
 join public.sb_channels c on c.id=(x->>'id')::uuid and c.owner_id=p_owner
 join public.sb_v11_review_destination_drafts d on d.owner_id=p_owner and d.channel_id=c.id and d.accept_private_intent
 join public.sb_v11_review_site_bindings b on b.owner_id=p_owner and b.site_id=p_site and b.channel_id=c.id and b.bind_intent
 ), state as (
 select r,items,coalesce(d.revision,0) revision,d.proposal,
 coalesce((r->>'draftActive')::boolean and (r->>'accountActive')::boolean,false) eligible
 from ready cross join choices left join public.sb_v11_creator_reviewer_proposals d on d.membership_id=p_membership and d.owner_id=p_owner and d.site_id=p_site
 where r is not null
 )
 select jsonb_build_object('siteId',p_site,'membershipId',p_membership,'membershipRevision',p_member_revision,'proposalRevision',revision,
 'eligible',eligible,'destinations',items,'proposal',proposal,'stale',coalesce(proposal is not null and (not eligible or proposal->>'membershipRevision' is distinct from p_member_revision::text or not exists(select 1 from jsonb_array_elements(items) x where x->>'id'=proposal->>'id' and x->>'title'=proposal->>'title' and x->>'channelRevision'=proposal->>'channelRevision' and x->>'bindingRevision'=proposal->>'bindingRevision')),false),
 'reviewerAccessEnabled',false)
 from state;
$$;
revoke all on function public.sb_v11_read_reviewer_proposal(uuid,uuid,uuid,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_read_reviewer_proposal(uuid,uuid,uuid,bigint) to service_role;
create function public.sb_v11_save_reviewer_proposal(p_owner uuid,p_site uuid,p_membership uuid,p_member_revision bigint,p_proposal_revision bigint,p_channel uuid,p_channel_revision bigint,p_binding_revision bigint)
returns integer language plpgsql security definer set search_path='' as $$
declare cur bigint;stored_owner uuid;stored_site uuid;prior jsonb;ready jsonb;choice jsonb;new_proposal jsonb;changed integer;
begin
 if p_owner is null or p_site is null or p_membership is null or p_member_revision is null or p_member_revision not between 1 and 9007199254740990 or p_proposal_revision is null or p_proposal_revision not between 0 and 9007199254740989 then return 0;end if;
 if p_channel is null then if p_channel_revision is not null or p_binding_revision is not null then return 0;end if;
 elsif p_channel_revision is null or p_binding_revision is null or p_channel_revision not between 1 and 9007199254740990 or p_binding_revision not between 1 and 9007199254740990 then return 0;end if;
 perform 1 from public.sb_profiles where id=p_owner and account_status='active' and (role='admin' or admin_level='owner') for update;if not found then return 0;end if;
 -- Existing review destination/binding writers lock channel then site. Same order.
 if p_channel is not null then perform 1 from public.sb_channels where id=p_channel and owner_id=p_owner for update;if not found then return 0;end if;end if;
 perform 1 from public.sb_site_pages where id=p_site and owner_id=p_owner and page_type='v11_account_draft' and status='draft' and slug='v11-account-draft-'||p_owner::text for update;if not found then return 0;end if;
 perform 1 from public.sb_v11_creator_memberships where id=p_membership and owner_id=p_owner and site_id=p_site and revision=p_member_revision for update;if not found then return 0;end if;
 select revision,owner_id,site_id,proposal into cur,stored_owner,stored_site,prior from public.sb_v11_creator_reviewer_proposals where membership_id=p_membership for update;
 if found and (stored_owner<>p_owner or stored_site<>p_site) then return 0;end if;
 if coalesce(cur,0)<>p_proposal_revision then return 0;end if;
 if p_channel is null then if prior is null then return 0;end if;new_proposal:=null;
 else
  ready:=public.sb_v11_read_reviewer_proposal(p_owner,p_site,p_membership,p_member_revision);
  if ready is null or (ready->>'eligible')::boolean is not true then return 0;end if;
  select x into choice from jsonb_array_elements(ready->'destinations') x where x->>'id'=p_channel::text and x->>'channelRevision'=p_channel_revision::text and x->>'bindingRevision'=p_binding_revision::text;
  if choice is null then return 0;end if;
  new_proposal:=choice||jsonb_build_object('membershipRevision',p_member_revision);
 end if;
 if cur is null then insert into public.sb_v11_creator_reviewer_proposals(membership_id,owner_id,site_id,revision,proposal) values(p_membership,p_owner,p_site,1,new_proposal) on conflict(membership_id) do nothing;
 else update public.sb_v11_creator_reviewer_proposals set revision=revision+1,proposal=new_proposal,updated_at=now() where membership_id=p_membership and owner_id=p_owner and site_id=p_site and revision=p_proposal_revision;end if;
 get diagnostics changed=row_count;return changed;
end $$;
revoke all on function public.sb_v11_save_reviewer_proposal(uuid,uuid,uuid,bigint,bigint,uuid,bigint,bigint) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_save_reviewer_proposal(uuid,uuid,uuid,bigint,bigint,uuid,bigint,bigint) to service_role;
commit;
