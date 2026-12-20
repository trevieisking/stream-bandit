# Isolated upload ledger option (draft, not enabled)

Use only a separately approved, isolated server binding with one pre-seeded fixture slot. Ordinary app users and browser code cannot access the binding. Each transfer claim is a conditional SQL update against the primary database; a claimed or uncertain row is never made available again by runtime code. The runtime gets no admin schema method or re-arm action.

Run with Node 24: `node --test d1-slot-ledger.test.mjs`. Tests use real disposable SQLite through the D1 prepared-statement shape. They show only one allocation across independent connections, closed states after reopening the database, and no second provider allocation even when a committed result is lost. The provider is simulated. A local result is not proof of a hosted D1 binding, provider destination, account privacy, signed Mux playback, or actual free usage.

This draft provisions no storage. Before any deployment with state, verify the cost and teardown of the exact isolated binding; do not assume restoring older code removes storage. Use no production Supabase tables or keys for the ledger. Keep the original preview unmodified until setup is approved and verification is available.

A second test uses the actual local Cloudflare D1 runtime: install `miniflare@5.20261216.0` in a disposable test checkout, then run `node --test d1-runtime.test.mjs`. It creates the schema, races two claims, records a fictional receipt and verifies the same slot is still consumed after restarting the local runtime. Telemetry is disabled; no hosted binding is used.
