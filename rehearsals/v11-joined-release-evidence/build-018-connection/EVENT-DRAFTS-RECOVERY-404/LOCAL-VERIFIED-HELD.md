# Private My Channel event scheduler recovery 404 — LOCAL VERIFIED / HOST HOLD
27 Dec 11:04 UK. Original 326 held source exact git blob a914f20eacf00b7cf769493b10ad6699501e4974 recovered and included in cumulative 403. New independent V11_PRIVATE_EVENT_DRAFTS_ENABLED gate defaults OFF, no API/render unless opted in, DB binding and cutoff. Exact original private schedule create/reopen/edit/delete, UTC date range, confirmation and owner scope; no broadcast, invitation, notification, provider, billing, publication or real account changes. Original native SQL replayed in a disposable PostgreSQL fixture; browser used synthetic scoped transport. Actual 348/347 unchanged; old migration approval expired and NOT applied/re-requested. Future approved installation and private hosted verification still required.

```
✔ priority queue covers all original add-ons once; access first and paid activation/public launch last (3.894116ms)
✔ connection order and access placeholders only change three private routes; original script and CSP unchanged (146.039809ms)
ℹ tests 458
ℹ suites 0
ℹ pass 458
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 36941.277279
waiting for server to start.... done
server started
PASS Real owner creates and reopens exact private schedule; retry unchanged, cumulative list sorted
PASS Exact owner and revision; cross-owner cannot read/change/delete; separate same ID does not affect first
PASS Invalid times, form fields or action denied; non-owner anonymous restricted and direct reads denied
PASS Exact confirmed deletion only removes own schedule, other owner remains; no provider state
4 native checks passed.
PASS 320 create/reopen/edit/cancel confirmation/delete, invalid time, signed-out clear, full overlay
PASS 390 create/reopen/edit/cancel confirmation/delete, invalid time, signed-out clear, full overlay
PASS 1366 create/reopen/edit/cancel confirmation/delete, invalid time, signed-out clear, full overlay
45 39 6 [] [] 63
[['/v11/api/private-event-drafts', 404]]
fixture-clean
b9a1c42d2e52f663b6c7ca3f49ba065942f227641ece2b74fd822e6b8f5292ec  candidate/dist/server/index.js
5b9741414b6cd2594dbe327a13303aa15ad2553a553df1f65a560935bfa2e0ed  candidate/dist/server/event-drafts-switch404.mjs
65cdaaef474c73baee5d28ed6947a2de6852101abcca7cbb024b2d8908e1a2be  candidate/dist/server/private-event-drafts018.mjs

```
[Recovery](https://github.com/trevieisking/stream-bandit/blob/01bc1041e9879197d877b3405286abfa0ac190dd/rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-DRAFTS-RECOVERY-404/LOCAL-CANDIDATE.json), [original evidence](https://github.com/trevieisking/stream-bandit/blob/2ea91ff6e63174330acfbcbe2b1a3b1d7041f77b/rehearsals/v11-joined-release-evidence/build-018-connection/EVENT-DRAFTS-326/HELD-EVENT-DRAFTS-EVIDENCE.md).
- candidate/dist/server/index.js: b9a1c42d2e52f663b6c7ca3f49ba065942f227641ece2b74fd822e6b8f5292ec
- candidate/dist/server/event-drafts-switch404.mjs: 5b9741414b6cd2594dbe327a13303aa15ad2553a553df1f65a560935bfa2e0ed
- candidate/dist/server/private-event-drafts018.mjs: 65cdaaef474c73baee5d28ed6947a2de6852101abcca7cbb024b2d8908e1a2be
- candidate/tests/private-event-drafts326.test.mjs: ed5ed59b495b042026e9d3231186ca00c0d2aa77b394dec2a3c09f9009bf5482
- candidate/tests/event-drafts-switch404.test.mjs: b845ba1c0e98d7451cce3722ffbbd9989ff237ad8b36e729ea817ce0d85e8dfc
- held-event-drafts.sql: 3a293cc94bedcba53d9233fda145d0b2c9ab2f4937d48798bd30bbc6d035cc9c
- native-test.mjs: 1d2732632b9bb16c75a79d63ab12c4ffef12015539f8ffa6bd344060bc71307d
- native.sh: 7f22c908aa55e43d892abfb3e19428026cfd4d4ac40283c6d66b13e63238bd3e
- browser-test.py: 2096020a372c8be85f0796c6af2b8088c339bd4394f86cdf1ed1bdd01083f813