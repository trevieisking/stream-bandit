# V11 · Media Library and Review Queue share one publisher

Disposable rehearsal for the service boundary, not a migration or rollout. Existing V7 routes, live catalogue, Mux, Supabase and Deep Water remain untouched.

`entry-points.sql` adds two internal functions to the same shared `publisher.sql` contract. Media Library may publish the matching ready media draft; Review Queue **Approve Only** does not write a catalogue row. Its separate **Approve and Publish** uses the same publisher and sets the exact queue-to-catalogue link in the same transaction. One source reuses one catalogue ID. A different source for the same title/year stays on review. The browser is not allowed to supply or impersonate an authenticated actor; fixture actor and provider facts stand in for a trusted server. No live adapter is installed.

Offline PGlite 0.6.3 passed both entry points, approve-only, stable retry, distinct-asset review, role denial, and simulated late failure of the review write. When the review write fails, the catalogue row and receipt roll back too. Run `node publish-paths.test.mjs` with `PGLITE_MODULE` or the indicated package.

`native-concurrency.sh` is a separate two-connection test. It refuses nonlocal PostgreSQL or any database name other than `v11_publish_rehearsal`. It proves overlap by observing a lock wait before allowing the first writer to commit. The cases are exact-source reuse and same-title/year, different source held for review. See the project plan for the recorded run status. No test fixture should be deployed to the live project.
