# Studio unsaved block edit 388 — local verified; private host preparation failed

Actual V11 snapshot 348, source 24aab300, rollback 347, confirmed custom one owner/zero groups/zero external. User's existing composer only offered add/move/duplicate/remove while composing; existing saved page ordinary block editor already worked. This bounded patch adds Edit to ordinary heading/text blocks in an opaque full viewport overlay before any draft write, keeps exact ID, order, independent duplicate and existing preview, supports cancel and content-limit feedback, stale block/session guard, no provider, no new schema, exact current private Pages tool only. One actual fixture draft save with correct ordered IDs and prior saved page retained. First browser exposed native maxlength validation before custom submit, added accessible invalid-event status and reran. Three widths, tests and exact route audit passed. Tried existing Site supported source helper opening with approved short-lived repository credential; helper returned only “Unable to prepare the Site” without matching ordinary credential handoff. Stopped per supported workflow, original checkout clean and HEAD still 24aab300, no source push or deployment. Existing preview unchanged. Do not retry repeatedly or bypass provider. [Exact recovery](https://github.com/trevieisking/stream-bandit/blob/a990e95aa4e457c1f9517f1be0fb57c409d6a74d/rehearsals/v11-joined-release-evidence/build-018-connection/COMPOSER-UNSAVED-EDIT-388/LOCAL-CANDIDATE.json).

```text
✔ ordinary edit preserves exact stable identity and block order, no duplicate, stale edit fails and no media/form mutation (2.586829ms)
✔ exact current Pages overlay only and previous duplicate/search retained; CSP matches updated script (126.348864ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1536.861805
PASS 320 unsaved full-overlay edit, cancel, length validation, duplicate independence, move order, single exact draft commit, old page unchanged
PASS 390 unsaved full-overlay edit, cancel, length validation, duplicate independence, move order, single exact draft commit, old page unchanged
PASS 1366 unsaved full-overlay edit, cancel, length validation, duplicate independence, move order, single exact draft commit, old page unchanged
ℹ tests 426
ℹ suites 0
ℹ pass 426
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 26722.148342
{
  routes: 45,
  unchanged: 44,
  changed: [
    'stream-bandit-studio-v11.0.001-build-018-test.html?mode=account-tool&tool=pages'
  ],
  fail: [],
  hashIssues: [],
  denials: 58
}
0117413b57d12dca42c02717d993c259ce2393847d4e3595c4ba3c4380a42909  candidate/dist/server/compose-unsaved-edit388.mjs
1902fb46188678a8894253d01e805cfabcd8270237a2b1924c1dbe8efb76bd36  candidate/dist/server/index.js
fd8025ba9d6657320b622cecc8f8b74309cfa62835adb7b5d0d9b1cbf2ea6f8a  browser.py

```
