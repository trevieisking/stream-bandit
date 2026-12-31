-- Owner-scoped event schedule drafts. No provider, viewer admission, notifications, billing, or publishing.
begin;
create table public.sb_v11_private_event_drafts(
 owner_id uuid not null references public.sb_profiles(id) on delete cascade,
 id uuid not null, revision uuid not null default gen_random_uuid(),
 title text not null check(title=btrim(title) and char_length(title) between 1 and 100 and title !~ '[[:cntrl:]]'),
 description text not null check(char_length(description)<=800),
 starts_at timestamptz not null, ends_at timestamptz,
 primary key(owner_id,id),check(isfinite(starts_at) and (ends_at is null or isfinite(ends_at) and ends_at>starts_at))
);
alter table public.sb_v11_private_event_drafts enable row level security;
revoke all on public.sb_v11_private_event_drafts from public,anon,authenticated,service_role;
create function public.sb_v11_own_event_drafts(p_action text,p_id uuid,p_revision uuid,p_title text,p_description text,p_start timestamptz,p_end timestamptz)
returns jsonb language plpgsql security definer set search_path='' as $$
declare a uuid:=auth.uid();e public.sb_v11_private_event_drafts%rowtype;rev uuid;
begin
 if a is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' or public.sb_is_owner() is not true then return null;end if;
 perform 1 from public.sb_profiles where id=a and account_status='active' for share;if not found then return null;end if;
 if p_action='read' and p_id is null and p_revision is null and p_title is null and p_description is null and p_start is null and p_end is null then
  return jsonb_build_object('ok',true,'events',coalesce((select jsonb_agg(jsonb_build_object('id',id,'revision',revision,'title',title,'description',description,'start',starts_at,'end',ends_at) order by starts_at,id) from public.sb_v11_private_event_drafts where owner_id=a),'[]'::jsonb));
 end if;
 if p_action is null or p_action not in ('create','edit','delete') or p_id is null then return null;end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(a::text,326));
 select * into e from public.sb_v11_private_event_drafts where owner_id=a and id=p_id for update;
 if p_action='delete' then
  if not found or e.revision is distinct from p_revision or p_title is not null or p_description is not null or p_start is not null or p_end is not null then return null;end if;
  delete from public.sb_v11_private_event_drafts where owner_id=a and id=p_id;return jsonb_build_object('ok',true,'id',p_id,'deleted',true);
 end if;
 if p_title is null or p_title<>btrim(p_title) or char_length(p_title) not between 1 and 100 or p_title~'[[:cntrl:]]' or p_description is null or char_length(p_description)>800 or p_start is null or not isfinite(p_start) or p_start < timestamptz '0001-01-01 00:00:00+00' or p_start >= timestamptz '10000-01-01 00:00:00+00' or date_trunc('minute',p_start)<>p_start or p_end is not null and (not isfinite(p_end) or p_end<=p_start or p_end >= timestamptz '10000-01-01 00:00:00+00' or date_trunc('minute',p_end)<>p_end) then return null;end if;
 if p_action='create' then
  if p_revision is not null then return null;end if;
  if e.id is not null then
   if e.title=p_title and e.description=p_description and e.starts_at=p_start and e.ends_at is not distinct from p_end then return jsonb_build_object('ok',true,'id',p_id,'revision',e.revision);end if;return null;
  end if;
  if (select count(*) from public.sb_v11_private_event_drafts where owner_id=a)>=50 then return null;end if;
  insert into public.sb_v11_private_event_drafts(owner_id,id,title,description,starts_at,ends_at) values(a,p_id,p_title,p_description,p_start,p_end) returning revision into rev;
 else
  if e.id is null or e.revision is distinct from p_revision then return null;end if;
  update public.sb_v11_private_event_drafts set title=p_title,description=p_description,starts_at=p_start,ends_at=p_end,revision=gen_random_uuid() where owner_id=a and id=p_id returning revision into rev;
 end if;
 return jsonb_build_object('ok',true,'id',p_id,'revision',rev);
end$$;
revoke all on function public.sb_v11_own_event_drafts(text,uuid,uuid,text,text,timestamptz,timestamptz) from public,anon,authenticated,service_role;
grant execute on function public.sb_v11_own_event_drafts(text,uuid,uuid,text,text,timestamptz,timestamptz) to authenticated;
commit;
