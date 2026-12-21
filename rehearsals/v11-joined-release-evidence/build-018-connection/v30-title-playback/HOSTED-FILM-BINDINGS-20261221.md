# V11 private full-film playback — 21 December 2026 11:50–11:55 UTC

## Exact baseline and rollback
- Owner-only Builder Preview snapshot 31, source `b49c07525d809f5c8c257ce1925f24cd29938bc4`; deployment `appgdep_6b290e4663cc81919df547f53c68e6cc`. No frontend redeploy after snapshot 31.
- Draft #609 branch rehearsal/v11-real-provider-bindings; earlier hosted evidence in HOSTED-SNAPSHOT31-20261221.md.
- Existing isolated `sb-v11-title-playback` v1 unchanged. Owner auth, current profile, exact mapped DB row, Production provider read, separate server-side signing key, short-lived signed HLS, unsigned manifest denial and no public fallback. Credentials remain in Edge Function Secrets.
- Owner explicitly approved additive signed playback IDs for the existing Library references, where missing. A proposed JWT-disabled bulk helper was rejected and never deployed; completed only exact individual asset checks and owner-approved additive changes through the existing Mux dashboard.

## Real provider and hosted results
- Published Library: 33 rows, 32 Mux rows / 30 distinct legacy stream IDs, one external YouTube link. Read-only matched all 41 assets visible in current Stream Bandit Production environment and confirmed nine distinct exact legacy IDs. Rehearsal environment contains only the previous short test asset. No changes to Chatternet.
- Added exactly one signed ID to each of the nine matched Production assets. Verified before and after that each original playback ID remains present. No new upload, re-encoding, removal, billing, database row, account, V7 URL or permission change. Existing two Pokémon draft bindings retained. Replaced only `SB_V11_PROD_SIGNED_BINDINGS` with twelve pinned movie mappings: two unpublished rehearsal rows + ten published rows sharing nine distinct assets. No token change.
- Production scope verified from the hosted player. All ten published movie IDs returned "Private signed video · owner access" using owner sign-in.
- Actual hosted decoded-video playback, briefly started then paused, passed on nine distinct streams:
  - Scary Movie 2026 — real duration 5740.44306s, decoded 1280×534, ready 4; seek from 4.120908s to 14.160053s.
  - Super Mario Galaxy Movie — 5903.52263s, 1280×536, ready 4.
  - DRAGN — 5535s, 1280×536, ready 4.
  - Deep water (the one matching row) — 6386.04167s, 1280×534, ready 4.
  - The Dark Knight — 5341.71139s, 1280×534, ready 4.
  - Mortal Kombat 2 — two Library rows with one same exact stream; 6358.66667s, 1280×536, ready 4.
  - Send Help — 6812.04167s, 1280×534, ready 4.
  - Crime 101 — 8544.45833s, 1280×534, ready 4.
  - The Strangers Chapter 3 — 5473.05092s, 1920×800, ready 4.
- Provider title is not a visual verification of the film contents; evidence is exact existing Library source binding and actual media decoding. No film watched end-to-end. Two Pokémon titles retain previous actual hosted queue/seek/quality pass, signed-out denial pass; actual nonowner account still NOT RUN.
- Direct private player: https://stream-bandit-builder-preview.chatterfriendsstreambandit.chatgpt.site/v11/connected/stream-bandit-player-v11.0.001-build-018-test.html?id=1d9fed3a-3882-43d9-a191-ee950fe18cb5
- Real account-backed history was not written; no new resume test.

## Open — do not promote
22 Mux Library rows (21 distinct legacy IDs) did not match current Production catalog. Do not substitute a same-name asset; Scream 7 and Mercy have same-title candidates whose rounded durations match existing DB durations but their exact playback IDs differ. Confirm ownership/identity and explicit V11-only replacement bindings before adding a signed ID to those candidates. Customer's existing V7 routes remain intact. The external YouTube title cannot use signed Mux without a different authorized source.
Existing current allowance showed zero overage at prior provider check; playback delivery consumption may vary, so do not claim indefinite zero cost. Short tests only.
Long continuous films not yet verified: active owner session is limited to 15 minutes; secure session renewal is needed before claiming uninterrupted long-film use.
Next: finish exact Library asset reconciliation, then verified scoped queue and new progress/resume using a disposable approved row (no real history), then remaining Studio, site-owned submissions/inbox, accessibility/privacy/owner permissions. Salvage tested changes only; no public promotion.
Rollback: do not remove added Mux IDs or change legacy IDs without explicit approval. Restore the previously saved two-entry bindings (secure configuration, not committed) to turn off additional V11 only access; snapshot 31 frontend is unchanged. Snapshot 30 still available for rollback if frontend ever changes.
