-- STAGING CANDIDATE ONLY. One private video-page draft per active Stream Bandit owner.
-- No publication, changes to V7 tables/policies, or Studio traffic is enabled here.
begin;
create schema sb_v11_draft_private;
revoke all on schema sb_v11_draft_private from public, anon, authenticated, service_role;
grant usage on schema sb_v11_draft_private to authenticated;

create table sb_v11_draft_private.video_page_draft (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  title text not null check (pg_catalog.char_length(title) between 1 and 80),
  movie_ids uuid[] not null check (coalesce(pg_catalog.array_ndims(movie_ids),1)=1 and pg_catalog.cardinality(movie_ids) <= 15),
  saved_at timestamptz not null default pg_catalog.clock_timestamp()
);
alter table sb_v11_draft_private.video_page_draft enable row level security;
revoke all on sb_v11_draft_private.video_page_draft from public, anon, authenticated, service_role;

-- The owner is always derived from Auth, never chosen by a request.
create function sb_v11_draft_private.require_owner(lock_profile boolean)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare actor uuid := auth.uid();
declare active_owner uuid;
begin
  if actor is null or coalesce(auth.jwt()->>'is_anonymous','') <> 'false' then
    raise exception 'This account cannot open Studio drafts.' using errcode='42501';
  end if;
  if lock_profile then
    select p.id into active_owner from public.sb_profiles p
      where p.id=actor and p.account_status='active' for share;
  else
    select p.id into active_owner from public.sb_profiles p
      where p.id=actor and p.account_status='active';
  end if;
  if active_owner is null or public.sb_is_owner() is not true then
    raise exception 'This account cannot open Studio drafts.' using errcode='42501';
  end if;
  return actor;
end $$;

-- Ordered, metadata-only availability. A removed video cannot silently be substituted.
create function sb_v11_draft_private.available(actor uuid, ids uuid[])
returns uuid[] language sql stable security invoker set search_path = '' as $$
  select coalesce(pg_catalog.array_agg(x.id order by x.position), '{}'::uuid[])
  from pg_catalog.unnest(ids) with ordinality as x(id,position)
  join public.sb_movies m on m.id=x.id
  where m.owner_id=actor and m.status='published';
$$;

create function sb_v11_draft_private.read_own()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := sb_v11_draft_private.require_owner(false);
declare draft sb_v11_draft_private.video_page_draft;
begin
  select d.* into draft from sb_v11_draft_private.video_page_draft d where d.owner_id=actor;
  if not found then return pg_catalog.jsonb_build_object('draft',null); end if;
  return pg_catalog.jsonb_build_object('draft',pg_catalog.jsonb_build_object(
    'revision',draft.revision,'title',draft.title,'movieIds',draft.movie_ids,
    'availableMovieIds',sb_v11_draft_private.available(actor,draft.movie_ids),'savedAt',draft.saved_at));
end $$;

create function sb_v11_draft_private.save_own(expected_revision integer, draft_title text, ordered_movie_ids uuid[])
returns jsonb language plpgsql security definer set search_path = '' as $$
declare actor uuid := sb_v11_draft_private.require_owner(true);
declare title_value text := pg_catalog.btrim(draft_title);
declare draft sb_v11_draft_private.video_page_draft;
declare visible_count integer;
begin
  if expected_revision is null or expected_revision < 0 or expected_revision >= 2147483647
    or title_value is null or pg_catalog.char_length(title_value) not between 1 and 80
    or title_value ~ '[[:cntrl:]]'
    or ordered_movie_ids is null or pg_catalog.cardinality(ordered_movie_ids)>15
    or coalesce(pg_catalog.array_ndims(ordered_movie_ids),1)<>1
    or pg_catalog.array_position(ordered_movie_ids,null) is not null
    or (select count(distinct id) from pg_catalog.unnest(ordered_movie_ids) as x(id))<>pg_catalog.cardinality(ordered_movie_ids) then
    raise exception 'Invalid Studio draft.' using errcode='22023';
  end if;

  -- Hold the exact eligible film rows until the save ends; the catalogue is never written.
  select count(*) into visible_count from (
    select m.id from public.sb_movies m
      where m.id=any(ordered_movie_ids) and m.owner_id=actor and m.status='published'
      order by m.id for share
  ) checked;
  if visible_count<>pg_catalog.cardinality(ordered_movie_ids) then
    raise exception 'One or more videos are no longer available to this draft.' using errcode='22023';
  end if;

  if expected_revision=0 then
    insert into sb_v11_draft_private.video_page_draft (owner_id,revision,title,movie_ids)
    values (actor,1,title_value,ordered_movie_ids)
    on conflict (owner_id) do nothing returning * into draft;
  else
    update sb_v11_draft_private.video_page_draft d
      set revision=d.revision+1,title=title_value,movie_ids=ordered_movie_ids,saved_at=pg_catalog.clock_timestamp()
      where d.owner_id=actor and d.revision=expected_revision returning d.* into draft;
  end if;
  if not found then return pg_catalog.jsonb_build_object('conflict',true); end if;
  return pg_catalog.jsonb_build_object('draft',pg_catalog.jsonb_build_object(
    'revision',draft.revision,'title',draft.title,'movieIds',draft.movie_ids,
    'availableMovieIds',draft.movie_ids,'savedAt',draft.saved_at));
end $$;

revoke execute on all functions in schema sb_v11_draft_private from public, anon, authenticated, service_role;
grant execute on function sb_v11_draft_private.read_own() to authenticated;
grant execute on function sb_v11_draft_private.save_own(integer,text,uuid[]) to authenticated;

-- Data API entry points are invoker functions. Privileged code and storage stay in a non-exposed schema.
create function public.sb_v11_get_video_page_draft()
returns jsonb language sql security invoker set search_path = '' as $$
 select sb_v11_draft_private.read_own();
$$;
create function public.sb_v11_save_video_page_draft(expected_revision integer,draft_title text,ordered_movie_ids uuid[])
returns jsonb language sql security invoker set search_path = '' as $$
 select sb_v11_draft_private.save_own(expected_revision,draft_title,ordered_movie_ids);
$$;
revoke execute on function public.sb_v11_get_video_page_draft() from public, anon, authenticated, service_role;
revoke execute on function public.sb_v11_save_video_page_draft(integer,text,uuid[]) from public, anon, authenticated, service_role;
grant execute on function public.sb_v11_get_video_page_draft() to authenticated;
grant execute on function public.sb_v11_save_video_page_draft(integer,text,uuid[]) to authenticated;
commit;
