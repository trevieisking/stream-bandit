# Website private intake safeguards 408–409 — 27 Dec 11:40 UK, LOCAL VERIFIED / HOST HOLD
Actual 348/347 remain unchanged. Local cumulative UI source 406 untouched. Neither candidate is deployed, office/site cancellation remains locked and distinct from clearing a draft. No data/account/provider/payment change.

408 uses exact prior review writer and 372 removal migration, then 407 intake marker. One post-root-lock new-submission guard; exact prior historical request lookup occurs first, owner list/withdraw/archive/restore/remove remain scoped. Both lock orderings, independent unstopped site and removed receipt replay verified. Native 8 groups (5 previous + 3 joined). Source: https://github.com/trevieisking/stream-bandit/blob/304438be8b20b14c558366c11f97171c6a49e38e/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-INTAKE-REVIEW-408/LOCAL-CANDIDATE.json.

409 exact existing Studio Edge handler and store (private-studio-sites018.mjs 7ed98070ed53bc7c5b119d9d8b8fceb2f78aa227b2411d129185b5d330365098, supabase-studio-store018.mjs 8633b4bb05557f768588be3b51cf6d3fb6e0ae86dbf1837b32741e7988575984, supabase-studio-edge018.mjs 5e7f1d0a58540d4448cd97821d04c55115924d2a7d8bb88f9bcdf187f6736f63) and Creator Contact Edge handler (55bf1e3ab83214a38cfbaae40f64106a4bf165065f2332c6ae445ef6191260cf). Fictional auth provider and actual local PostgreSQL writer, not hosted. Suppress response after committed send, stop intake, same exact request returns original receipt ID and original timestamp, no contents in acknowledgement. Fresh request both old/current revision and changed payload rejected; signed-out/nonowner denied, removed receipts cannot reappear. No code change needed in these existing adapters. Separate actual core browser script harness at 390px (accountStudioScript and accountContactScript, not full hosted Worker). Both keep unconfirmed input, same request ID succeeds after stop, fresh request denied and truthful wording. One row each; separate fixtures cleaned. Browser proof is core UI only; actual hosted authenticated test still outstanding.

[Native source](https://github.com/trevieisking/stream-bandit/blob/c04a1662af5ae53fafc685908bb05f001e69da9f/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-INTAKE-RECEIPTS-409/LOCAL-CANDIDATE.json) | [Browser source](https://github.com/trevieisking/stream-bandit/blob/d97f88a1ff449dc03564a4c455631972849abc43/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-INTAKE-RECEIPTS-409/BROWSER-RECOVERY.json).

Next review capture-release and direct mutation scope: new release capture after marker must fail, exact saved immutable release reads retained, no restore/publish; inspect actual grants and other writer paths. Full website closure remains incomplete; no public promotion.

```
b8855dc86633919f7c78e94976d2398c3ad5fb7484e677f20216f8153743bb77  held-review-intake-guard.sql
100eed1cb59d1ea0c7409977ad9576a48d13b106abc343d3c512817c345f1bc4  native.mjs
d5fff81c00308cec03c56c5ae402d85ef78b4de1eaf7a7771fb4537252f1ad27  fixture.sql
waiting for server to start.... done
server started
PASS exact archived terminal, stale/foreign/unsigned/extra denied, idempotent removal, old submit blocked, media/site/channel preserved
PASS concurrent restore versus removal serializes one winner
PASS concurrent old submit and removal cannot create a replacement
PASS both exact lock orders: delete first denies restore; restore first denies stale delete
PASS minimal retry marker only, no stored title/note/source
PASS submit-first after stop: exact historical retry and list preserved, explicit withdraw/archive/restore/remove remain scoped, removed old request cannot resurrect, new intake blocked
PASS stop-first review race rejects after owner/root lock; exact stop retry and cross-owner denial
PASS independent unstopped original, existing tombstone and media/root/binding retention
356bca1a85b5eadb62ae66f38e5ca17b53176156d1bc943b707c32bfbe248094  native.mjs
6c720fce4d95ad2a76d18c0f81c7b61a9c22abb489355028bd844d454b2a3281  browser.py
waiting for server to start.... done
server started
PASS exact current Edge handlers and native stopped writers: suppressed committed response, original ID+timestamp acknowledged, no contents exposed, fresh/stale/different request denied, one unchanged receipt each
PASS deleted historical fixture receipts cannot be recreated by old submissions after intake stop
PASS actual form and contact UI scripts at 390px: unconfirmed commit, retry without retyping, truthful success after stop, fresh send denied
PASS exact UI runtimes use same request ID on retry and a different ID for later submission; one row per fixture and no false success on new request

```
