-- Private invitation drafts only. No invitation is delivered or membership granted.
begin;
create table public.sb_v11_invitation_drafts(
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 recipient_id uuid not null references public.sb_profiles(id) on delete cascade,
 username text not null check(length(username) between 2 and 80 and username~'^[a-zA-Z0-9_.-]+$'),
 status text not null default 'draft' check(status in ('draft','withdrawn')),
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default clock_timestamp(),
 unique(site_id,recipient_id),check(owner_id<>recipient_id)
);
alter table public.sb_v11_invitation_drafts enable row level security;
revoke all on public.sb_v11_invitation_drafts from public,anon,authenticated,service_role;
create function public.sb_v11_invitation_drafts_list(p_site uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or not public.sb_is_owner() then return null;end if;
 if not exists(select 1 from public.sb_profiles p where p.id=actor and p.account_status='active') or not exists(select 1 from public.sb_site_pages s where s.id=p_site and s.owner_id=actor and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||actor::text) then return null;end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'username',r.username,'status',r.status,'revision',r.revision,'updatedAt',r.updated_at,'invitationEnabled',false,'eligible',r.eligible) order by r.updated_at desc,r.id)
 from (select d.id,d.username,d.status,d.revision,d.updated_at,
 d.status='draft' and exists(select 1 from public.sb_profiles p where p.id=d.recipient_id and p.account_status='active' and lower(p.username)=lower(d.username))
 and (select count(*) from public.sb_profiles p where lower(p.username)=lower(d.username) and p.account_status='active' and p.id<>actor)=1
 and not exists(select 1 from public.sb_v11_creator_memberships m where m.site_id=p_site and m.member_id=d.recipient_id) as eligible
 from public.sb_v11_invitation_drafts d where d.site_id=p_site and d.owner_id=actor order by d.updated_at desc,d.id limit 100) r),'[]'::jsonb);
end $$;
create function public.sb_v11_invitation_draft_change(p_site uuid,p_action text,p_username text,p_id uuid,p_revision bigint,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); target uuid; actual_username text; eligible_count integer; row public.sb_v11_invitation_drafts%rowtype;
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or not public.sb_is_owner() then return null;end if;
 perform 1 from public.sb_profiles p where p.id=actor and p.account_status='active' for share;
 if not found then return null;end if;
 perform 1 from public.sb_site_pages s where s.id=p_site and s.owner_id=actor and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||actor::text for update;
 if not found then return null;end if;
 if p_action='save' and p_id is null and p_revision is null and p_confirm is false then
  if p_username is null or p_username<>btrim(p_username) or length(p_username) not between 2 and 80 or p_username!~'^[a-zA-Z0-9_.-]+$' then return null;end if;
  select count(*)::integer,min(p.id::text)::uuid into eligible_count,target from public.sb_profiles p where lower(p.username)=lower(p_username) and p.account_status='active' and p.id<>actor;
  if eligible_count<>1 then return null;end if;
  select p.username into actual_username from public.sb_profiles p where p.id=target and p.account_status='active' and lower(p.username)=lower(p_username) for share;
  if not found or exists(select 1 from public.sb_v11_creator_memberships m where m.site_id=p_site and m.member_id=target) then return null;end if;
  insert into public.sb_v11_invitation_drafts(owner_id,site_id,recipient_id,username) values(actor,p_site,target,actual_username) on conflict(site_id,recipient_id) do nothing;
  select * into row from public.sb_v11_invitation_drafts d where d.site_id=p_site and d.owner_id=actor and d.recipient_id=target;
  if not found or row.status<>'draft' or lower(row.username)<>lower(actual_username) then return null;end if;
 elsif p_action in ('withdraw','reopen') and p_username is null and p_id is not null and p_revision is not null and p_revision>0 and p_confirm is true then
  select * into row from public.sb_v11_invitation_drafts d where d.site_id=p_site and d.owner_id=actor and d.id=p_id and d.revision=p_revision for update;
  if not found then return null;end if;
  if p_action='withdraw' and row.status='draft' then
    update public.sb_v11_invitation_drafts d set status='withdrawn',revision=d.revision+1,updated_at=clock_timestamp() where d.id=row.id returning * into row;
  elsif p_action='reopen' and row.status='withdrawn' then
    if not exists(select 1 from public.sb_profiles p where p.id=row.recipient_id and p.account_status='active' and lower(p.username)=lower(row.username))
     or (select count(*) from public.sb_profiles p where lower(p.username)=lower(row.username) and p.account_status='active' and p.id<>actor)<>1
     or exists(select 1 from public.sb_v11_creator_memberships m where m.site_id=p_site and m.member_id=row.recipient_id) then return null;end if;
    update public.sb_v11_invitation_drafts d set status='draft',revision=d.revision+1,updated_at=clock_timestamp() where d.id=row.id returning * into row;
  else return null;end if;
 else return null;end if;
 return jsonb_build_object('id',row.id,'username',row.username,'status',row.status,'revision',row.revision,'updatedAt',row.updated_at,'invitationEnabled',false);
end $$;
revoke all on function public.sb_v11_invitation_drafts_list(uuid),public.sb_v11_invitation_draft_change(uuid,text,text,uuid,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_invitation_drafts_list(uuid),public.sb_v11_invitation_draft_change(uuid,text,text,uuid,bigint,boolean) to authenticated;
commit;
