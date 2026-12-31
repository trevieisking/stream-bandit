-- Private account policy draft lifecycle. Legacy archived policy text is not in
-- this table; no public policy, visitor agreement, role or prior policy body change.
begin;
alter table public.sb_v11_policy_drafts add column draft_instance uuid not null default pg_catalog.gen_random_uuid();
alter table public.sb_v11_policy_drafts add constraint sb_v11_policy_draft_instance_unique unique(draft_instance);
-- Existing authenticated INSERT table grant covers future columns: generate
-- the identifier server-side regardless of any caller-supplied value.
create function public.sb_v11_policy_draft_assign_instance()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 new.draft_instance:=pg_catalog.gen_random_uuid();
 return new;
end $$;
revoke all on function public.sb_v11_policy_draft_assign_instance() from public,anon,authenticated,service_role;
create trigger v11_policy_draft_assign_instance before insert on public.sb_v11_policy_drafts for each row execute function public.sb_v11_policy_draft_assign_instance();
-- Retain only the last discarded instance identifier per exact owner and slug.
-- It contains no policy wording; absent -> created -> discarded cannot revive
-- a stale open editor that previously saw an empty slot.
create table public.sb_v11_policy_draft_tombstones(
 owner_id uuid not null references auth.users(id) on delete cascade,
 slug text not null check(slug in ('terms','privacy','cookies','copyright','creator-content','cancellation','family-watch','accessibility')),
 last_discarded_instance uuid not null,
 primary key(owner_id,slug)
);
alter table public.sb_v11_policy_draft_tombstones enable row level security;
revoke all on public.sb_v11_policy_draft_tombstones from public,anon,authenticated,service_role;
create function public.sb_v11_own_policy_draft_lifecycle(p_action text,p_slug text,p_anchor uuid,p_revision integer,p_body text,p_version text,p_confirm boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid(); saved public.sb_v11_policy_drafts%rowtype; current_anchor uuid; current_revision integer:=0; exists_draft boolean; changed boolean:=false;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true or not exists(select 1 from public.sb_profiles p where p.id=a and p.account_status='active') then raise exception 'Denied' using errcode='42501';end if;
 if p_action is null or p_action not in ('read','save','discard') or p_slug is null or p_slug not in ('terms','privacy','cookies','copyright','creator-content','cancellation','family-watch','accessibility') then raise exception 'Invalid request' using errcode='22023';end if;
 if p_action='read' and (p_anchor is not null or p_revision is not null or p_body is not null or p_version is not null or p_confirm is not null) then raise exception 'Invalid read' using errcode='22023';end if;
 if p_action='save' and (p_revision is null or p_revision<0 or p_revision>=2147483646 or p_body is null or length(p_body)<1 or length(p_body)>12000 or btrim(p_body)='' or p_version is null or length(p_version)>80 or p_version<>btrim(p_version) or p_confirm is not null) then raise exception 'Invalid save' using errcode='22023';end if;
 if p_action='discard' and (p_anchor is null or p_revision is null or p_revision<1 or p_revision>2147483646 or p_body is not null or p_version is not null or p_confirm is distinct from true) then raise exception 'Invalid discard' using errcode='22023';end if;
 -- Same owner and selected slug serialized; existing update row lock also
 -- interoperates with old preview's direct RLS save path before rollout.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text||':'||p_slug,310));
 select * into saved from public.sb_v11_policy_drafts d where d.owner_id=a and d.slug=p_slug for update;
 exists_draft:=found;
 if exists_draft then
  current_anchor:=saved.draft_instance;current_revision:=saved.revision;
 else
  select t.last_discarded_instance into current_anchor from public.sb_v11_policy_draft_tombstones t where t.owner_id=a and t.slug=p_slug;
 end if;
 if p_action='save' then
  if p_anchor is distinct from current_anchor or p_revision<>current_revision then raise exception 'Draft changed; reopen' using errcode='23505';end if;
  if not exists_draft then
   insert into public.sb_v11_policy_drafts(owner_id,slug,revision,body,version_label) values(a,p_slug,1,p_body,p_version) returning * into saved;
   exists_draft:=true;changed:=true;current_anchor:=saved.draft_instance;
  elsif saved.body is distinct from p_body or saved.version_label is distinct from p_version then
   update public.sb_v11_policy_drafts set body=p_body,version_label=p_version,revision=p_revision+1 where owner_id=a and slug=p_slug and draft_instance=p_anchor and revision=p_revision returning * into saved;
   if not found then raise exception 'Draft changed; reopen' using errcode='23505';end if;
   changed:=true;
  end if;
 elsif p_action='discard' then
  if not exists_draft or p_anchor is distinct from current_anchor or p_revision<>current_revision then raise exception 'Draft changed; reopen' using errcode='23505';end if;
  insert into public.sb_v11_policy_draft_tombstones(owner_id,slug,last_discarded_instance) values(a,p_slug,current_anchor)
   on conflict(owner_id,slug) do update set last_discarded_instance=excluded.last_discarded_instance;
  delete from public.sb_v11_policy_drafts where owner_id=a and slug=p_slug and draft_instance=p_anchor and revision=p_revision;
  if not found then raise exception 'Draft changed; reopen' using errcode='23505';end if;
  exists_draft:=false;changed:=true;
 end if;
 return jsonb_build_object('ok',true,'slug',p_slug,'anchor',current_anchor,'changed',changed,'draft',case when exists_draft then jsonb_build_object('revision',saved.revision,'body',saved.body,'version',saved.version_label,'instance',saved.draft_instance) else null end);
end $$;
revoke all on function public.sb_v11_own_policy_draft_lifecycle(text,text,uuid,integer,text,text,boolean) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_policy_draft_lifecycle(text,text,uuid,integer,text,text,boolean) to authenticated;
commit;
