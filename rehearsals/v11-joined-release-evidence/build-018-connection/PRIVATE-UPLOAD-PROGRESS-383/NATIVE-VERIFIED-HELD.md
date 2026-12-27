# Private upload history 383 — native race and list verification (local hold)

Exact existing private snapshot 348 remains unchanged. The held account history SQL from 382 is byte-identical. Tested an isolated disposable PostgreSQL fixture with 101 fictional current own private entries, no real media or account records. Result: bounded latest 100 with exact order/more, owner-only, inactive/anonymous/raw denial, source and revision checks. Both simultaneous save/remove orders serialize, stale winner rejected; source replacement invalidates stale removal and only new source/position appears. Fictional runner exited 0. This does not authorize or apply the real additional schema or Edge changes; the live private preview and V7 unchanged. [Staged fixture](https://github.com/trevieisking/stream-bandit/blob/ce26bf321f7048f50e196e9bb8e2e4454f557388/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-UPLOAD-PROGRESS-383/STAGED-NATIVE-CHECKS.json).

```text
waiting for server to start.... done
server started
PASS native list bounded 100/101, order, no raw URLs, inactive and anonymous denied; existing source-bound progress checks, reload, CAS, removal tombstone, replaced/removed/source/foreign/published/raw access denied; list current only and nonowner denied
PASS native PG lock contention in both save/remove orders; source replacement rejects stale remove; current list matches only latest source/position
37c9cf5d27d7ef28ffd69094ca647dceb0634458bb6a769f307239ba6bd87014  held-private-upload-progress.sql
34218dd72e031e8c6bd15be5fe3738d5a05132aa7f4e99ab8e27f7c44b98a2f4  native.mjs
f6dd94c176e8b415119380701066f2e6b7288106238ba057fab3f0054e37c826  checks.sql
b88aa71891d7b643adaefaafa1a30f88f9ca56581de1086b15c0b1c143fce43f  native.sh

```
