# V11 simultaneous-write native PostgreSQL rehearsal

Use the same atomic-write-fixture.sql as ATOMIC-WRITE-FIXTURE.md. This companion
test starts a new PostgreSQL database bound only to 127.0.0.1 on a temporary port
with a random temporary bootstrap password, then shuts it down and removes its
files. It does not connect to a hosted service. With verified local PostgreSQL
and the pg driver installed, set PG_BIN_DIR and optionally PG_MODULE, then run
node --test atomic-write-native.test.mjs.

PostgreSQL 17.12: seven tests passed, three repeated runs with no failures.
A separate database connection observed real lock waiters via pg_blocking_pids,
rather than estimating concurrency from timing. Release disablement, logout,
suspension and unpublishing committed first each refused a waiting write.
When a valid write acquired locks first, it finished before logout could
commit, and the next write was refused. Separate sessions editing one position
preserved the first committed revision and required an explicit re-read before
the next deliberate seek. A different sample actor could still save.

This replaces the fixture's native concurrency gap, not the production
authorization gap. The SQL, role setup and write endpoint remain isolated.
Verify equivalent locks and RLS on the actual Supabase candidate, plus
its private HTTPS test and rollback, before allowing a real write.
