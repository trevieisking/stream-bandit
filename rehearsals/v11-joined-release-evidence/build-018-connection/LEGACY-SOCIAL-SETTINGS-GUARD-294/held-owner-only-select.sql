-- LOCAL HOLD ONLY. Existing V7 clients rely on broad select and fail open on missing
-- rows; owner-only tightening requires caller compatibility or coordinated retirement.
-- This is intentionally restrictive defense in depth, not a full migration.
begin;
create policy sb_legacy_social_settings_owner_read_guard on public.sb_profile_social_settings
as restrictive for select to anon,authenticated
using ((select auth.uid()) is not null and user_id=(select auth.uid()));
commit;
