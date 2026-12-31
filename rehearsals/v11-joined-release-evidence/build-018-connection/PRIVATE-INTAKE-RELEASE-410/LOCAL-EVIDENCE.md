# Private website intake stop — release candidate gate 410 (LOCAL NATIVE; HOST HOLD)
27 Dec 11:50 UK. Actual Site snapshot 348 / fallback 347 rechecked unchanged; local cumulative source 406 remains unchanged. No actual migration, deletion, provider, billing, public site or restore operation.
Read-only current catalog retrieved exact capture, saved release read, comparison check, restore preflight, source/declaration function definitions and actual helper bodies. Candidate guard adds marker check after exact capture root FOR UPDATE, and denies restore preflight after current root verification. Historical immutable read and comparison preserved; current revision becomes earlier, no new capture (including old capture request) is acknowledged after stop, no restore availability is claimed. Current capture has revision+manifest idempotence only while active, not request-ID replay. Actual source/declaration historical checks not changed in this slice. Exact native replay uses current helper bodies and a non-media fictional website; branches for typed media, group manifests and other hosted triggers not exercised. Three test groups prove service-only ACL, exact read access, stale/fresh capture and restore denial, capture-first and stop-first root lock ordering, unrelated active website continues. No actual release, restore or data changes. This is not full cancellation. Next other new mutations: invitation draft create/reopen, creator policy changes, membership/price/reviewer and direct writer scope; historical withdrawal/removal separate. Check exact current functions and native locks one at a time. 
[Recovery source](https://github.com/trevieisking/stream-bandit/blob/5722da6dd3f59f3137b00135e81b5041e96e01ae/rehearsals/v11-joined-release-evidence/build-018-connection/PRIVATE-INTAKE-RELEASE-410/LOCAL-CANDIDATE.json).
```
waiting for server to start.... done
server started
PASS exact service ACL, historical immutable copy/check retained; capture exact old retry and new current revision denied after stop; restore preflight denied, no false success
PASS capture-first root race preserves one immutable copy and rejects fresh capture
PASS stop-first root race denies capture, unrelated active site unchanged
clean

```
