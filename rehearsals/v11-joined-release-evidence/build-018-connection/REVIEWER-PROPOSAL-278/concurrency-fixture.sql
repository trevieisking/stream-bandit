\set ON_ERROR_STOP on
create role anon;create role authenticated;create role service_role bypassrls;
create table public.sb_profiles(id uuid primary key,account_status text,role text,admin_level text,can_submit boolean);
create table public.sb_site_pages(id uuid primary key,owner_id uuid,status text,page_type text,slug text,title text,settings_json jsonb);
create table public.sb_channels(id uuid primary key,owner_id uuid,name text);
insert into sb_profiles values('11111111-1111-4111-8111-111111111111','active','admin','owner',true),('22222222-2222-4222-8222-222222222222','active','member','none',true);
insert into sb_site_pages values('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111','draft','v11_account_draft','v11-account-draft-11111111-1111-4111-8111-111111111111','Fictional site','{}');
insert into sb_channels values('55555555-5555-4555-8555-555555555555','11111111-1111-4111-8111-111111111111','Fictional channel');
-- Private creator-site membership directory. No join/invite or access enforcement.
CREATE TABLE public.sb_v11_creator_memberships (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id uuid NOT NULL REFERENCES public.sb_profiles(id) ON DELETE CASCADE,
 site_id uuid NOT NULL REFERENCES public.sb_site_pages(id) ON DELETE CASCADE,
 member_id uuid NOT NULL REFERENCES public.sb_profiles(id) ON DELETE CASCADE,
 draft_status text NOT NULL DEFAULT 'Pending' CHECK(draft_status IN ('Pending','Active','Suspended')),
 revision bigint NOT NULL DEFAULT 1 CHECK(revision BETWEEN 1 AND 9007199254740990),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(site_id,member_id),
 CHECK(owner_id<>member_id)
);
CREATE INDEX sb_v11_creator_memberships_owner_site_order ON public.sb_v11_creator_memberships(owner_id,site_id,created_at DESC,id ASC);
ALTER TABLE public.sb_v11_creator_memberships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sb_v11_creator_memberships FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.sb_v11_creator_memberships TO service_role;
CREATE FUNCTION public.sb_v11_transition_creator_membership(p_owner uuid,p_site uuid,p_membership uuid,p_expected bigint,p_action text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $$
DECLARE prior text; next_status text; changed integer;
BEGIN
 IF p_owner IS NULL OR p_site IS NULL OR p_membership IS NULL OR p_expected IS NULL OR p_expected<1 OR p_expected>=9007199254740990 OR p_action IS NULL OR p_action NOT IN ('activate','suspend','restore') THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_profiles WHERE id=p_owner AND account_status='active' AND (role='admin' OR admin_level='owner') FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 PERFORM 1 FROM public.sb_site_pages WHERE id=p_site AND owner_id=p_owner AND status='draft' AND page_type='v11_account_draft' AND slug='v11-account-draft-'||p_owner::text FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 SELECT draft_status INTO prior FROM public.sb_v11_creator_memberships WHERE id=p_membership AND owner_id=p_owner AND site_id=p_site AND revision=p_expected FOR UPDATE;
 IF NOT FOUND THEN RETURN 0; END IF;
 next_status:=CASE WHEN prior='Pending' AND p_action='activate' THEN 'Active' WHEN prior='Active' AND p_action='suspend' THEN 'Suspended' WHEN prior='Suspended' AND p_action='restore' THEN 'Active' ELSE NULL END;
 IF next_status IS NULL THEN RETURN 0; END IF;
 UPDATE public.sb_v11_creator_memberships SET draft_status=next_status,revision=revision+1,updated_at=pg_catalog.now()
 WHERE id=p_membership AND owner_id=p_owner AND site_id=p_site AND revision=p_expected;
 GET DIAGNOSTICS changed=ROW_COUNT;RETURN changed;
END;
$$;
REVOKE ALL ON FUNCTION public.sb_v11_transition_creator_membership(uuid,uuid,uuid,bigint,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.sb_v11_transition_creator_membership(uuid,uuid,uuid,bigint,text) TO service_role;
-- Private creator-review destination preparation only. This table grants no member access,
-- reviewer delegation, actual intake, signed playback, publication or changes to existing rows.
create table public.sb_v11_review_destination_drafts(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 channel_id uuid not null references public.sb_channels(id) on delete cascade,
 accept_private_intent boolean not null default false,
 revision bigint not null check(revision>=1),
 updated_at timestamptz not null default now(),
 primary key(owner_id,channel_id)
);
alter table public.sb_v11_review_destination_drafts enable row level security;
revoke all on public.sb_v11_review_destination_drafts from public,anon,authenticated,service_role;
create function public.sb_v11_review_destination_draft(p_owner uuid,p_channel uuid,p_action text,p_expected bigint,p_accept boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare found_row public.sb_v11_review_destination_drafts%rowtype; title text; recorded boolean; current_rev bigint; current_intent boolean;
begin
 if p_owner is null or p_channel is null or p_action is null or p_action not in ('read','save') then raise exception 'Invalid draft request' using errcode='22023'; end if;
 if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then raise exception 'Denied' using errcode='42501'; end if;
 if p_action='read' then
  if p_expected is not null or p_accept is not null then raise exception 'Invalid draft request' using errcode='22023'; end if;
  select c.name into title from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner;
 else
  if p_expected is null or p_expected<0 or p_expected>=9007199254740991 or p_accept is null then raise exception 'Invalid draft request' using errcode='22023'; end if;
  -- Serialize against channel owner changes and competing saves.
  select c.name into title from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner for update;
 end if;
 if not found or title is null or char_length(title) not between 1 and 200 or title~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
 select d.* into found_row from public.sb_v11_review_destination_drafts d where d.owner_id=p_owner and d.channel_id=p_channel;
 recorded:=found;current_rev:=coalesce(found_row.revision,0);current_intent:=coalesce(found_row.accept_private_intent,false);
 if p_action='save' then
  if p_expected<>current_rev and not(p_expected+1=current_rev and p_accept=current_intent) then raise exception 'Stale draft' using errcode='23505'; end if;
  if p_accept<>current_intent then
   insert into public.sb_v11_review_destination_drafts(owner_id,channel_id,accept_private_intent,revision)
    values(p_owner,p_channel,p_accept,current_rev+1)
    on conflict(owner_id,channel_id) do update set accept_private_intent=excluded.accept_private_intent,revision=excluded.revision,updated_at=pg_catalog.now();
   current_rev:=current_rev+1;current_intent:=p_accept;recorded:=true;
  end if;
 end if;
 return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'channelTitle',title,'configured',recorded,'revision',current_rev,'acceptIntent',current_intent,'intakeEnabled',false);
end;
$$;
revoke all on function public.sb_v11_review_destination_draft(uuid,uuid,text,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_review_destination_draft(uuid,uuid,text,bigint,boolean) to service_role;
-- A channel's display or channel-level review preference is not site intake consent.
-- This is private, reversible preparation only. Nothing here grants actual submission or reviewer access.
create table public.sb_v11_review_site_bindings(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 site_id uuid not null references public.sb_site_pages(id) on delete cascade,
 channel_id uuid not null references public.sb_channels(id) on delete cascade,
 bind_intent boolean not null default false,
 revision bigint not null check(revision>=1),
 updated_at timestamptz not null default now(),
 primary key(owner_id,site_id,channel_id)
);
alter table public.sb_v11_review_site_bindings enable row level security;
revoke all on public.sb_v11_review_site_bindings from public,anon,authenticated,service_role;
create function public.sb_v11_review_site_binding(p_owner uuid,p_channel uuid,p_site uuid,p_action text,p_expected bigint,p_bind boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare channel_name text; site_name text; sites jsonb; prior public.sb_v11_review_site_bindings%rowtype; current_rev bigint; current_intent boolean; channel_intent boolean;
begin
 if p_owner is null or p_channel is null or p_action is null or p_action not in ('list','read','save') then raise exception 'Invalid draft request' using errcode='22023'; end if;
 if not exists(select 1 from public.sb_profiles p where p.id=p_owner and p.account_status='active' and (p.role='admin' or p.admin_level='owner')) then raise exception 'Denied' using errcode='42501'; end if;
 if p_action='save' then
  if p_site is null or p_expected is null or p_expected<0 or p_expected>=9007199254740991 or p_bind is null then raise exception 'Invalid draft request' using errcode='22023'; end if;
  select c.name into channel_name from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner for update;
 else
  if p_expected is not null or p_bind is not null or (p_action='list' and p_site is not null) or (p_action='read' and p_site is null) then raise exception 'Invalid draft request' using errcode='22023'; end if;
  select c.name into channel_name from public.sb_channels c where c.id=p_channel and c.owner_id=p_owner;
 end if;
 if not found or channel_name is null or char_length(channel_name) not between 1 and 200 or channel_name~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
 select coalesce((select d.accept_private_intent from public.sb_v11_review_destination_drafts d where d.owner_id=p_owner and d.channel_id=p_channel),false) into channel_intent;
 if p_action='list' then
  select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',x.id,'title',x.name) order by x.name,x.id),'[]'::jsonb) into sites from
   (select s.id,coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') name
    from public.sb_site_pages s where s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object' order by s.id limit 101) x;
  if pg_catalog.jsonb_array_length(sites)>100 or exists(select 1 from pg_catalog.jsonb_array_elements(sites) x where char_length(x->>'title') not between 1 and 200 or (x->>'title')~'[[:cntrl:]]') then raise exception 'Invalid saved site' using errcode='22023'; end if;
  return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'sites',sites,'channelIntent',channel_intent,'intakeEnabled',false);
 end if;
 if p_action='save' then
  select coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') into site_name from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object' for update;
 else
  select coalesce(nullif(pg_catalog.btrim(s.settings_json#>>'{design,title}'),''),nullif(pg_catalog.btrim(s.title),''),'Private website') into site_name from public.sb_site_pages s where s.id=p_site and s.owner_id=p_owner and s.page_type='v11_account_draft' and s.status='draft' and pg_catalog.jsonb_typeof(s.settings_json)='object';
 end if;
 if not found or site_name is null or char_length(site_name) not between 1 and 200 or site_name~'[[:cntrl:]]' then raise exception 'Denied' using errcode='42501'; end if;
 select b.* into prior from public.sb_v11_review_site_bindings b where b.owner_id=p_owner and b.site_id=p_site and b.channel_id=p_channel;
 current_rev:=coalesce(prior.revision,0);current_intent:=coalesce(prior.bind_intent,false);
 if p_action='save' then
  if p_expected<>current_rev and not(p_expected+1=current_rev and p_bind=current_intent) then raise exception 'Stale draft' using errcode='23505'; end if;
  if p_bind<>current_intent then
   insert into public.sb_v11_review_site_bindings(owner_id,site_id,channel_id,bind_intent,revision) values(p_owner,p_site,p_channel,p_bind,current_rev+1)
    on conflict(owner_id,site_id,channel_id) do update set bind_intent=excluded.bind_intent,revision=excluded.revision,updated_at=pg_catalog.now();
   current_rev:=current_rev+1;current_intent:=p_bind;
  end if;
 end if;
 return pg_catalog.jsonb_build_object('ok',true,'channelId',p_channel,'siteId',p_site,'siteTitle',site_name,'revision',current_rev,'bindIntent',current_intent,'channelIntent',channel_intent,'intakeEnabled',false);
end;
$$;
revoke all on function public.sb_v11_review_site_binding(uuid,uuid,uuid,text,bigint,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_review_site_binding(uuid,uuid,uuid,text,bigint,boolean) to service_role;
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
\i migration.sql
insert into sb_v11_creator_memberships(id,owner_id,site_id,member_id,draft_status) values('44444444-4444-4444-8444-444444444444','11111111-1111-4111-8111-111111111111','33333333-3333-4333-8333-333333333333','22222222-2222-4222-8222-222222222222','Active');
insert into sb_v11_review_destination_drafts(owner_id,channel_id,accept_private_intent,revision) values('11111111-1111-4111-8111-111111111111','55555555-5555-4555-8555-555555555555',true,1);
insert into sb_v11_review_site_bindings(owner_id,site_id,channel_id,bind_intent,revision) values('11111111-1111-4111-8111-111111111111','33333333-3333-4333-8333-333333333333','55555555-5555-4555-8555-555555555555',true,1);
