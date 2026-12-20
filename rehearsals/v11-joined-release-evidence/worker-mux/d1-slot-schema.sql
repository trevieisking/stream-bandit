-- Isolated worker's draft database only. Not a production migration.
CREATE TABLE v11_fixture_slot (
 slot_id TEXT PRIMARY KEY NOT NULL,
 singleton INTEGER NOT NULL DEFAULT 1 UNIQUE CHECK (singleton = 1),
 owner_id TEXT NOT NULL,
 state TEXT NOT NULL DEFAULT 'reserved' CHECK (state IN ('reserved','claimed','issued','held')),
 fence TEXT UNIQUE,
 upload_id TEXT UNIQUE,
 provider_started_at TEXT,
 hold_reason TEXT CHECK (hold_reason IN ('access-ended','unverified-provider-response','unknown-result')),
 CHECK (
   (state='reserved' AND fence IS NULL AND upload_id IS NULL AND provider_started_at IS NULL AND hold_reason IS NULL) OR
   (state='claimed' AND fence IS NOT NULL AND upload_id IS NULL AND provider_started_at IS NULL AND hold_reason IS NULL) OR
   (state='issued' AND fence IS NOT NULL AND upload_id IS NOT NULL AND provider_started_at IS NOT NULL AND hold_reason IS NULL) OR
   (state='held' AND fence IS NOT NULL AND upload_id IS NULL AND provider_started_at IS NULL AND hold_reason IS NOT NULL)
 )
) STRICT;
