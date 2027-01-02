-- DISPOSABLE REHEARSAL ONLY. Prerequisite: the existing single-draft schema.
-- Drafts overlay an existing owned page by stable UUID. No writes to the page itself.
begin;
create table sb_v11_draft_private.existing_page_draft (
  owner_id uuid not null references auth.users(id) on delete cascade,
  -- Do not change V7 deletion semantics. Recheck the current page on every operation.
  page_id uuid not null,
  revision integer not null check (revision > 0),
  movie_ids uuid[] not null check (pg_catalog.cardinality(movie_ids) <= 15),
  primary key (owner_id,page_id)
);
alter table sb_v11_draft_private.existing_page_draft enable row level security;
revoke all on sb_v11_draft_private.existing_page_draft from public, anon, authenticated, service_role;

create function sb_v11_draft_private.owned_page(target_page uuid, lock_page boolean)
returns uuid language plpgsql security invoker set search_path='' as $$
declare actor uuid := sb_v11_draft_private.require_owner(lock_page);
begin
  if lock_page then
    perform 1 from public.sb_site_pages p where p.id=target_page and p.owner_id=actor
      and p.slug not in ('landing','home','home-page') for share;
  else
    perform 1 from public.sb_site_pages p where p.id=target_page and p.owner_id=actor
      and p.slug not in ('landing','home','home-page');
  end if;
  if not found then raise exception 'Page unavailable for a private draft.' using errcode='42501'; end if;
  return actor;
end $$;

create function sb_v11_draft_private.read_existing(target_page uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid := sb_v11_draft_private.owned_page(target_page,true);
declare d sb_v11_draft_private.existing_page_draft;
begin
  select * into d from sb_v11_draft_private.existing_page_draft
    where owner_id=actor and page_id=target_page;
  if not found then return pg_catalog.jsonb_build_object('draft',null); end if;
  return pg_catalog.jsonb_build_object('draft',pg_catalog.jsonb_build_object(
    'pageId',target_page,'revision',d.revision,'movieIds',d.movie_ids,
    'availableMovieIds',sb_v11_draft_private.available(actor,d.movie_ids)));
end $$;

create function sb_v11_draft_private.save_existing(target_page uuid, expected_revision integer, ordered_movie_ids uuid[])
returns jsonb language plpgsql security definer set search_path='' as $$
declare actor uuid := sb_v11_draft_private.owned_page(target_page,true);
declare d sb_v11_draft_private.existing_page_draft;
declare eligible_ids uuid[];
begin
  if expected_revision is null or expected_revision<0 or expected_revision>=2147483647
    or ordered_movie_ids is null or pg_catalog.cardinality(ordered_movie_ids)>15
    or coalesce(pg_catalog.array_ndims(ordered_movie_ids),1)<>1
    or pg_catalog.array_position(ordered_movie_ids,null) is not null
    or (select count(distinct id) from pg_catalog.unnest(ordered_movie_ids) as x(id))<>pg_catalog.cardinality(ordered_movie_ids) then
    raise exception 'Invalid Studio page draft.' using errcode='22023';
  end if;
  select coalesce(pg_catalog.array_agg(eligible.id),'{}'::uuid[]) into eligible_ids from (
    select m.id from public.sb_movies m
      where m.id=any(ordered_movie_ids) and m.owner_id=actor and m.status='published'
      order by m.id for share
  ) eligible;
  if pg_catalog.cardinality(eligible_ids)<>pg_catalog.cardinality(ordered_movie_ids) then
    return pg_catalog.jsonb_build_object('unavailableMovieIds',coalesce((
      select pg_catalog.array_agg(id order by pos)
      from pg_catalog.unnest(ordered_movie_ids) with ordinality x(id,pos)
      where not (id=any(eligible_ids))
    ),'{}'::uuid[]));
  end if;
  if expected_revision=0 then
    insert into sb_v11_draft_private.existing_page_draft values(actor,target_page,1,ordered_movie_ids)
      on conflict (owner_id,page_id) do nothing returning * into d;
  else
    update sb_v11_draft_private.existing_page_draft
      set revision=revision+1,movie_ids=ordered_movie_ids
      where owner_id=actor and page_id=target_page and revision=expected_revision returning * into d;
  end if;
  if not found then return pg_catalog.jsonb_build_object('conflict',true); end if;
  return pg_catalog.jsonb_build_object('draft',pg_catalog.jsonb_build_object(
    'pageId',target_page,'revision',d.revision,'movieIds',d.movie_ids,'availableMovieIds',d.movie_ids));
end $$;

revoke execute on function sb_v11_draft_private.owned_page(uuid,boolean), sb_v11_draft_private.read_existing(uuid),
  sb_v11_draft_private.save_existing(uuid,integer,uuid[]) from public, anon, authenticated, service_role;
grant execute on function sb_v11_draft_private.read_existing(uuid), sb_v11_draft_private.save_existing(uuid,integer,uuid[]) to authenticated;
commit;
