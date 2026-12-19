# V7 watch position source boundary

Audited exact GitHub source cbbcf17313506e3b8d580f8443e3e60f5f9cdd1d, not deployed V7 bytes or every historical bookmark. The previous two-way tab fixture modeled a potential shared writer, not proof that the actual primary V7 players write the V11 account row.

| Exact path | Lines | Observed |
|---|---:|---|
| index.html | 84–93 | Primary Player 2, Library and Continue Watching links |
| player-2-clean-machine-v7-12-58-test.html | 31,38 | Own playback events write browser key stream-bandit-progress-v6-73; no account progress write in this file |
| player-one-global-helpers-v7-3-3-test.html | 34–70, script wiring below | Uses the continue/resume and watch-history helpers |
| continue-resume-player-v6-73.js | 18,19,27 | Reads/writes browser progress |
| watch-history-player-v6-74.js | 15–17 | Reads/writes browser history and progress |
| continue-watching-global-helpers-v7-3-9-test.html | 45–72 | Browser progress plus catalogue reads; individual save controls are separate |
| watch-history-global-helpers-v7-4-0-test.html | 43–69 | Browser history/progress and catalogue reads |
| player-two-global-helpers-v7-3-4-test.html and player-2-progress-helper-v6-78-9-4-test.html | redirect documents | Both go to the selected Player 2 route |

The inspected shared core save and shell files contain no sb_watch_progress operations. Separately, read-only production catalog metadata confirmed `sb_watch_progress` has own-row RLS for both read/check, authenticated table INSERT/UPDATE grants and no custom table trigger to fence release generations. The anonymous table grant is not evidence of anonymous row access: the own-row RLS predicate also applies. Other historical writers and production routing were not exhaustively audited.

## Compatibility decision

Keep browser-local V7 history separate and leave the V7 keys untouched. Do not bulk copy browser-local positions into V11: the selected legacy key is not scoped by authenticated viewer, and those values cannot be attributed by title or timestamp alone. Continue use of existing account-scoped Supabase history, already proven read-only in V11. Require a separate production-shaped HTTP writer check and reviewed cross-session transition before enabling V11 writes. Prove exact live Player 1/2 bytes match this source or rerun the audit against the deployment; if any cloud writer exists outside these routes, verify it separately. Never disable the old owner RLS or clear browser history to simplify a switch. No deploy or database modification.
