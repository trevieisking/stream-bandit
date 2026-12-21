# V11 account-backed video-page draft candidate

**Draft only.** Nothing in this directory is applied to Supabase, imported by the current Studio, or included in the production migration chain. Snapshot 40 remains the tab-draft preview.

- One temporary V11 video page draft per active Stream Bandit owner. Title and ordered IDs only. Owner is derived from the authenticated account. Current video ownership/publication is checked when saving; a withdrawn item does not silently change the saved draft.
- Isolated private schema and RLS; authenticated callers receive only the two narrowly scoped functions, no table grants. No browser service key. No arbitrary URL, player credentials, raw token, or public page content saved. Normal playback still uses the existing private player.
- Save with the revision the editor reviewed. A stale revision returns a conflict and must never be retried as an overwrite automatically. Keep the local edit until the owner compares with a fresh account read. An uncertain response should be reconciled by re-reading, not sending repeated writes.
- The current tab-only draft must not be uploaded automatically when the feature is enabled. An explicit copy/save action passes the revision and ordered video IDs; clear only after confirming the account read. No publishing path is added.
- Rehearsal: `npm ci && node --test account-drafts.test.mjs` in this folder. PGlite uses fictional accounts and tables matching the verified dependency names and types. This is not a hosted gateway or real identity pass.
- Before enabling: approve the exact private addition separately. Test schema/grants in an isolated approved database, then prove actual owner read/save/reopen and stale revision handling on a disposable private record. Check signed-out denial, another account isolation, unchanged V7/published HTML, and unchanged website controls. Do not create public signup or write to existing page records.
- Rollback: keep/restore the prior private Studio client. The proposed pause script removes the new execute grants but retains any saved rows. Do not drop the schema or delete records to troubleshoot.
