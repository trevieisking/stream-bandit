-- Disposable PostgreSQL fixture, not a Supabase migration.
create role v11_fixture_worker;
create role v11_fixture_browser;
create schema v11_upload_fixture;
revoke all on schema v11_upload_fixture from public;
create table v11_upload_fixture.slots (
 slot_id uuid primary key,
 owner_id uuid not null,
 state text not null default 'reserved' check (state in ('reserved','claimed','issued','held')),
 fence uuid unique,
 upload_id text unique,
 provider_started_at timestamptz,
 hold_reason text check (hold_reason in ('access-ended','unverified-provider-response','unknown-result')),
 check (
   (state='reserved' and fence is null and upload_id is null and provider_started_at is null and hold_reason is null) or
   (state='claimed' and fence is not null and upload_id is null and provider_started_at is null and hold_reason is null) or
   (state='issued' and fence is not null and upload_id is not null and provider_started_at is not null and hold_reason is null) or
   (state='held' and fence is not null and upload_id is null and provider_started_at is null and hold_reason is not null)
 )
);
revoke all on table v11_upload_fixture.slots from public;
grant usage on schema v11_upload_fixture to v11_fixture_worker;
grant select on v11_upload_fixture.slots to v11_fixture_worker;
grant update (state,fence,upload_id,provider_started_at,hold_reason) on v11_upload_fixture.slots to v11_fixture_worker;
