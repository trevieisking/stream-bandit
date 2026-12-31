# Private upload account history 382 — local verified; hosted HOLD

Base owner-only V11 snapshot 348, source 24aab3001e51d1513bed2a004b7a1abb7de0f030. Prior source-bound player candidate 381 remains local. No live migration, new account, real upload, playback, provider, billing, permission, or domain action. Actual preview remains 348. 

The new list RPC checks active owner scope, exact current saved private draft Mux source hash, positive duration and position bounds; old source, removed and tombstoned entries do not render. It returns only title IDs, source version, revision, position and bounded most-recent 100 with clear overflow. Cards read through existing owner-only endpoint, unavailable metadata is reported instead of guessed. No raw media URLs or other account identifiers in new list payload. The fixture-gated Watch History/Continue Watching route merges verified account position with owner private cards; old tab positions cannot override or resurrect them. Full-page per-title removal uses exact current source/revision/position, confirmation, CAS and tombstone. Existing published progress unchanged. Denied or incomplete private reads show unavailable; no private media request. Actual endpoint remains unmounted by default; fixture flag only. 

Recovery [exact patch and fictional tests](https://github.com/trevieisking/stream-bandit/blob/499725945bf7ea3f51ed4b17b099f1e86417568e/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-UPLOAD-PROGRESS-382/LOCAL-CANDIDATE.json).

```text
waiting for server to start.... done
server started
PASS native owner exact source, reload, CAS, removal tombstone, replaced/removed/source/foreign/published/raw access denied; list current only and nonowner denied
✔ List is exact owner-scoped, validated, no raw source, no user id or duplicate, rechecked before output (325.824967ms)
ℹ tests 1
ℹ suites 0
ℹ pass 1
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1037.347391
PASS 320 current account row confirmation, stale delete rejected, matching tab removed, private account position overrides tab, exact CAS removal, no stale private history, denied access and unaffected second title
PASS 390 current account row confirmation, stale delete rejected, matching tab removed, private account position overrides tab, exact CAS removal, no stale private history, denied access and unaffected second title
PASS 1366 current account row confirmation, stale delete rejected, matching tab removed, private account position overrides tab, exact CAS removal, no stale private history, denied access and unaffected second title
ℹ tests 426
ℹ suites 0
ℹ pass 426
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 38219.968497
{"routeVariants":45,"unchanged":45,"changed":0,"fail":[],"hashIssues":[],"denied":59,"statuses":[401,404]}
37c9cf5d27d7ef28ffd69094ca647dceb0634458bb6a769f307239ba6bd87014  held-private-upload-progress.sql
b8aa60201eca267a5c69462a65c03c56bd8d22c7dc26b47af10259852946276b  candidate/dist/server/connected018.mjs
fe3dee91674e279a43e563ce83eaec72d41c8d9cf53c0b30f45636c22a02c447  candidate/dist/server/index.js
e2ef5519469b3773894219f83adc8b75693aaa2f986c17b6ec35a62ab773fb41  candidate/dist/server/private-upload-progress380.mjs
6040cd462445daa49193c1bc247d5c7660696e2b5c44766be3987c5a9fa3131f  candidate/dist/server/private-progress-watch382.mjs
cd3017e51c85b8111791d82736423ad458008920bad5908aa3efadc656ad24c7  browser.py
8c866d0086f4c7a50f8deec4a0629537c8e52d1dabcd45997fe3bd69d4768dcd  handler.test.mjs
57dcd871d2747a69b96faf395ba8746d14cecceec21000209c5258ed8961fc7a  checks.sql

```

Remaining: prove >100 behavior and current owner revocation, source/position races against list/removal in native fixtures before approval. Existing 100-card endpoint may omit older metadata, explicitly indicates unavailable; no false claim that all history is served. Approval and readback for additive shared database migration / Edge source-check and private deployment are outstanding.