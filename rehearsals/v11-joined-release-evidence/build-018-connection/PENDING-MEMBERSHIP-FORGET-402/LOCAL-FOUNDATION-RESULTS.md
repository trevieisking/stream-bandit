# Pending creator membership removal 402 — native + transport LOCAL VERIFIED / HOST HOLD
27 Dec 2026 10:45 UK. Preserve exact private Site 348/rollback 347; candidate 401 not replaced. No hosted migration, preview, actual memberships, settings, permission, payment or signup change.

Read-only shared database catalogue: original private status Pending/Active/Suspended, revision, distinct member, unique site/member, no membership insert function. Two inbound cascading child tables: plan drafts and reviewer proposals. Each child (including cleared revision/empty quote) must block removal; same recipient invitation also blocks to avoid altering its eligibility. Existing native scope locks owner active admin/owner, exact saved draft site, membership FOR UPDATE; pending at revision 1 only, explicit confirm; deny changed/active/suspended, unknown inbound dependency. Service-role RPC execute only, no raw write grant. No account record removed. Existing actual transition and quote saver definitions replayed unchanged (fingerprints 744dd66a679e81146cf52c2197aec2cf / 764da6251748d16d35dfb54bbc24b2c0), exact table metadata/relevant constraints with disposable fixtures, fictional identities.

Native results:
- exact owner/site/role/status/revision/confirmation, existing and unknown dependencies, raw role denial, original account and other creator preserved, active or previously changed pending refused.
- actual native activation-before-delete, delete-before-activation, actual quote-before-delete race; dependency preserved without cascade.
- opt-in exact browser proxy/edge through actual native RPC; visitor/origin/forged-owner/confirmation/owner denial, foreign scope, wrong receipt, exact success and stale replay. Provider and transport are fictional; no real Edge deployed.

Remaining: owner Actions full-page confirmation UI and durable mounted route, programmatic and browser tests, migration and secure private host approval. Need clarify no direct member creation/onboarding; existing invitation workflow remains locked. User's actual accounts and active memberships must never be deleted by this feature. Preserve 401 default routes and approved layout. No extra cost.

[Exact recovery](https://github.com/trevieisking/stream-bandit/blob/4456ba9cde6ef5851ff2fef53c1b8289b709de03/rehearsals/v11-joined-release-evidence/build-018-connection/PENDING-MEMBERSHIP-FORGET-402/LOCAL-FOUNDATION.json)
- held-pending-membership-forget.sql: cc1d00206c491c7df3b8d5cb4ae6b2419ff2aa3a0fd527acf54c06d1f0a272a4
- exact-membership-functions.sql: 83659b5fe7cc7f5ad845b785fe9dcaa692b2b1fd4078961f5cfe9b3223b2bfa6
- native.sql: bbe583709a4d0ee8aa834805a9af42150e54771bdd58a04c10efeb78e1aadd7f
- native.mjs: 35843c4e9654057fb0e3b42913f11ee6605eef6184ecc11fec03935f09916f9a
- native.sh: 918413e55de8e08664fc24d479ec7ef1d6f0f06b529412df8e9108dceac21a1f
- pending-membership-forget402.mjs: 8488c57fbdcf744b1a86b3613e5e35c07d11575b6b419960aa7a73226b18fd55
- group-membership018.mjs: 71f31fe0976675700aa401af5d5d048e5f3eac7b1c85d2133b98dffff6cd9f22
- private-accessibility018.mjs: 347637d7fd9fc5a3f0acab59b613de122b5021d41152115302fea3e28b38dbf4
- accessibility-preferences018.mjs: 8bf868d2b4891e53d0f71049212c6088b972cdf3cdce2dd5607dc30cc80ba37e