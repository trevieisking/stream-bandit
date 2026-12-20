-- Fictional baseline only. Do not apply in an application database.
create role catalogue_guest;
create role catalogue_member;
create schema media_privacy_fixture;
grant usage on schema media_privacy_fixture to catalogue_guest,catalogue_member;
create function media_privacy_fixture.fixture_actor() returns uuid
 language sql stable set search_path=pg_catalog
 as $$select nullif(current_setting('app.test_actor',true),'')::uuid$$;
revoke all on function media_privacy_fixture.fixture_actor() from public;
grant execute on function media_privacy_fixture.fixture_actor() to catalogue_member;

create table media_privacy_fixture.catalogue (
 id uuid primary key,
 owner_id uuid not null,
 title text not null,
 year integer,
 published boolean not null default false,
 public_metadata_approved boolean not null default false,
 source_reference text,
 poster_source text
);
create table media_privacy_fixture.member_allow (
 actor uuid not null,
 movie_id uuid not null references media_privacy_fixture.catalogue,
 active boolean not null,
 primary key(actor,movie_id)
);
create table media_privacy_fixture.resume (
 actor uuid not null,
 movie_id uuid not null references media_privacy_fixture.catalogue,
 seconds numeric not null,
 primary key(actor,movie_id)
);
alter table media_privacy_fixture.catalogue enable row level security;
alter table media_privacy_fixture.member_allow enable row level security;
alter table media_privacy_fixture.resume enable row level security;
grant select on media_privacy_fixture.catalogue to catalogue_guest,catalogue_member;
grant select on media_privacy_fixture.member_allow,media_privacy_fixture.resume to catalogue_member;
create policy old_published on media_privacy_fixture.catalogue for select using (published);
create policy own_allow on media_privacy_fixture.member_allow for select to catalogue_member
 using(actor=media_privacy_fixture.fixture_actor());
create policy own_resume on media_privacy_fixture.resume for select to catalogue_member
 using(actor=media_privacy_fixture.fixture_actor());
