-- Local disposable PostgreSQL only. This file is not a production migration.
create role sb_fixture_browser;
create role sb_fixture_gateway;
create role sb_fixture_owner;
create schema sb_atomic_fixture authorization sb_fixture_owner;
set role sb_fixture_owner;

create table sb_atomic_fixture.release_pointer (
  singleton boolean primary key default true check (singleton),
  live boolean not null,
  generation integer not null check (generation > 0)
);
create table sb_atomic_fixture.profiles (
  actor uuid primary key,
  active boolean not null,
  trusted_owner boolean not null
);
create table sb_atomic_fixture.sessions (
  id uuid primary key,
  actor uuid not null references sb_atomic_fixture.profiles,
  generation integer not null,
  expires timestamptz not null,
  revoked boolean not null default false
);
create table sb_atomic_fixture.titles (
  id uuid primary key,
  actor uuid not null references sb_atomic_fixture.profiles,
  published boolean not null,
  duration_seconds numeric not null check (duration_seconds between .01 and 86400)
);
create table sb_atomic_fixture.saves (
  actor uuid not null,
  movie uuid not null,
  kind text not null check (kind in ('like','favourite','watchlist')),
  primary key (actor,movie,kind)
);
create table sb_atomic_fixture.progress (
  actor uuid not null,
  movie uuid not null,
  seconds numeric not null,
  finished boolean not null,
  revision timestamptz not null,
  primary key (actor,movie)
);

create function sb_atomic_fixture.write_action(
  ticket uuid, movie uuid, action text, target boolean,
  expected timestamptz, position_seconds numeric, finished_now boolean
) returns jsonb
language plpgsql security definer set search_path to pg_catalog
as $$
declare
  gate sb_atomic_fixture.release_pointer%rowtype;
  session_row sb_atomic_fixture.sessions%rowtype;
  actor_row sb_atomic_fixture.profiles%rowtype;
  title_row sb_atomic_fixture.titles%rowtype;
  next_revision timestamptz;
  current_stamp timestamptz;
begin
  if ticket is null or movie is null or action is null or action not in ('like','favourite','watchlist','progress') then
    return jsonb_build_object('status',400);
  end if;
  -- Always lock in this order. A gate change UPDATE on any of these rows
  -- conflicts with the shared lock until the authorized write commits.
  select r.* into gate from sb_atomic_fixture.release_pointer r where r.singleton for share;
  if not found or not gate.live then return jsonb_build_object('status',403); end if;
  select s.* into session_row from sb_atomic_fixture.sessions s where s.id=ticket for share;
  if not found or session_row.revoked or session_row.generation<>gate.generation then
    return jsonb_build_object('status',403);
  end if;
  select p.* into actor_row from sb_atomic_fixture.profiles p where p.actor=session_row.actor for share;
  if not found or not actor_row.active or not actor_row.trusted_owner then
    return jsonb_build_object('status',403);
  end if;
  select t.* into title_row from sb_atomic_fixture.titles t where t.id=movie for share;
  if not found or not title_row.published or title_row.actor<>session_row.actor then
    return jsonb_build_object('status',403);
  end if;
  current_stamp := clock_timestamp();
  if session_row.expires<=current_stamp then return jsonb_build_object('status',403); end if;
  if action <> 'progress' then
    if target is null or expected is not null or position_seconds is not null or finished_now is not null then
      return jsonb_build_object('status',400);
    end if;
    if target then
      insert into sb_atomic_fixture.saves(actor,movie,kind) values(session_row.actor,movie,action) on conflict do nothing;
    else
      delete from sb_atomic_fixture.saves s where s.actor=session_row.actor and s.movie=write_action.movie and s.kind=action;
    end if;
    return jsonb_build_object('status',200);
  end if;
  if target is not null or position_seconds is null or finished_now is null or position_seconds<0
     or position_seconds>title_row.duration_seconds+0.5
     or (finished_now and position_seconds<greatest(0,title_row.duration_seconds-1))
     or (expected is not null and (not isfinite(expected) or expected>current_stamp+interval '30 seconds')) then
    return jsonb_build_object('status',400);
  end if;
  next_revision := greatest(date_trunc('milliseconds',current_stamp),expected+interval '1 millisecond');
  if expected is null then
    insert into sb_atomic_fixture.progress(actor,movie,seconds,finished,revision)
     values(session_row.actor,movie,round(position_seconds,2),finished_now,next_revision)
    on conflict do nothing;
  else
    update sb_atomic_fixture.progress p set seconds=round(position_seconds,2),finished=finished_now,revision=next_revision
     where p.actor=session_row.actor and p.movie=write_action.movie and p.revision=expected;
  end if;
  if not found then return jsonb_build_object('status',409); end if;
  return jsonb_build_object('status',200,'revision',next_revision);
end;
$$;

revoke all on schema sb_atomic_fixture from public;
revoke all on all tables in schema sb_atomic_fixture from public;
revoke all on function sb_atomic_fixture.write_action(uuid,uuid,text,boolean,timestamptz,numeric,boolean) from public;
grant usage on schema sb_atomic_fixture to sb_fixture_gateway;
grant execute on function sb_atomic_fixture.write_action(uuid,uuid,text,boolean,timestamptz,numeric,boolean) to sb_fixture_gateway;
reset role;
