-- Creator website policy drafts, distinct from platform policy documents.
-- No legal advice, published policy, acceptance, site visibility or account change.
begin;
create table public.sb_v11_creator_site_policy_drafts(
 site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 slug text not null check(slug in ('terms','privacy','cookies','copyright','refunds','community','contact')),
 body text not null check(length(body) between 1 and 12000 and body~'[^[:space:]]'),
 version_label text not null default '' check(length(version_label)<=80),
 revision bigint not null default 1 check(revision>0),
 status text not null default 'draft' check(status in ('draft','withdrawn')),
 updated_at timestamptz not null default clock_timestamp(),
 primary key(site_id,slug)
);
alter table public.sb_v11_creator_site_policy_drafts enable row level security;
revoke all on public.sb_v11_creator_site_policy_drafts from public,anon,authenticated,service_role;
create function public.sb_v11_own_site_policy_drafts(p_site uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or not public.sb_is_owner() then return null;end if;
 if not exists(select 1 from public.sb_profiles p where p.id=actor and p.account_status='active') or not exists(select 1 from public.sb_site_pages s where s.id=p_site and s.owner_id=actor and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||actor::text) then return null;end if;
 return coalesce((select jsonb_agg(jsonb_build_object('slug',d.slug,'body',d.body,'version',d.version_label,'revision',d.revision,'status',d.status,'updatedAt',d.updated_at,'legalReviewRequired',true) order by d.slug) from public.sb_v11_creator_site_policy_drafts d where d.site_id=p_site and d.owner_id=actor),'[]'::jsonb);
end $$;
create function public.sb_v11_own_site_policy_change(p_site uuid,p_slug text,p_action text,p_revision bigint,p_body text,p_version text,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); row public.sb_v11_creator_site_policy_drafts%rowtype;
begin
 if actor is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or not public.sb_is_owner() or p_slug is null or p_slug not in ('terms','privacy','cookies','copyright','refunds','community','contact') or p_revision is null or p_revision<0 then return null;end if;
 perform 1 from public.sb_profiles p where p.id=actor and p.account_status='active' for share;
 if not found then return null;end if;
 perform 1 from public.sb_site_pages s where s.id=p_site and s.owner_id=actor and s.page_type='v11_account_draft' and s.status='draft' and s.slug='v11-account-draft-'||actor::text for update;
 if not found then return null;end if;
 if p_action='save' and p_confirm is false and p_body is not null and length(p_body) between 1 and 12000 and p_body~'[^[:space:]]' and p_version is not null and length(p_version)<=80 then
  if p_revision=0 then
   insert into public.sb_v11_creator_site_policy_drafts(site_id,owner_id,slug,body,version_label) values(p_site,actor,p_slug,p_body,p_version) on conflict do nothing returning * into row;
  else
   update public.sb_v11_creator_site_policy_drafts d set body=p_body,version_label=p_version,revision=d.revision+1,updated_at=clock_timestamp()
   where d.site_id=p_site and d.owner_id=actor and d.slug=p_slug and d.revision=p_revision and d.status='draft' returning * into row;
  end if;
  if not found then return null;end if;
 elsif p_action in ('withdraw','reopen') and p_confirm is true and p_revision>0 and p_body is null and p_version is null then
  update public.sb_v11_creator_site_policy_drafts d set status=case when p_action='withdraw' then 'withdrawn' else 'draft' end,revision=d.revision+1,updated_at=clock_timestamp()
   where d.site_id=p_site and d.owner_id=actor and d.slug=p_slug and d.revision=p_revision and d.status=case when p_action='withdraw' then 'draft' else 'withdrawn' end returning * into row;
  if not found then return null;end if;
 else return null;end if;
 return jsonb_build_object('slug',row.slug,'body',row.body,'version',row.version_label,'revision',row.revision,'status',row.status,'updatedAt',row.updated_at,'legalReviewRequired',true);
end $$;
revoke all on function public.sb_v11_own_site_policy_drafts(uuid),public.sb_v11_own_site_policy_change(uuid,text,text,bigint,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_site_policy_drafts(uuid),public.sb_v11_own_site_policy_change(uuid,text,text,bigint,text,text,boolean) to authenticated;
commit;
