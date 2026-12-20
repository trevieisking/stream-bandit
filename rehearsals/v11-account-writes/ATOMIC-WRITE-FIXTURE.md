# V11 atomic authorization and write fixture

This is a disposable PostgreSQL contract, not a production migration or a new
function on Supabase. The gateway-only function resolves the actor from the
fixture session. It checks and locks the release pointer, session, trusted
profile and exact published title in a fixed order, then performs the save or
revision-fenced progress update in that same transaction. Gate changes must
update those same rows; a separate cache check does not qualify. The owner
of the fixture function is a dedicated no-login role; ordinary browser
and gateway roles cannot write tables directly. The gateway is allowed to
execute the single fixture function, not to create grants. SQL is static and
schema-qualified. An ordinary browser has no callable endpoint for this SQL.

Run node --test atomic-write-fixture.test.mjs with local PGlite (PGLITE_MODULE
is optional when installed through the module path). Passed three fixture
groups: idempotent saves and role boundaries; committed logout, expired session,
suspension, owner downgrade, unpublished title and inactive/stale release
followed by denial; stale progress, intentional rewind and second viewer
isolation. All rows and roles are fictional. PGlite is single-connection:
these are ordered gate-change tests with real SQL, not a multi-session
lock-contention test, and do not validate the actual Supabase PostgREST
boundary or prove deployed rollback. Next real candidate must independently
verify multi-session races and equivalent trusted policy on its actual tables.
