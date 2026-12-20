# Supabase V11 writer transport, 20 December 00:30 UK check

A read-only schema check on existing Stream Bandit confirms movies have
id, owner_id, status and numeric duration_seconds, and profiles have id and
account_status. V11's existing owner-read connection remains separate.

The draft transport has no real-provider activation path. It defaults off;
the only enablement uses an injected provider double for the exact fictional
origin/key. Require a current bounded server-side session, account identity,
active profile, trusted owner RPC, matching published title and known duration
before progress. Favourites/Likes/Watchlist only target their signed-in
actor and exact title. Ordinarily transport redirects are rejected, mutation
requests are not retried, and late/unknown responses do not claim success.
No credential or provider response is written to logs.

Run node --test *.test.mjs with PGlite installed (or PGLITE_MODULE pointed
at the local module). Eleven test groups passed, including four new
provider contract tests and the unchanged database and progress fixtures.
No live data, payment, signup or permissions changed. Remaining: make
session/release/title revocation and mutation atomic at the database before
live writes. A request-time check does not formally close the interval
between authorization and the protected write. This draft must not be deployed.
