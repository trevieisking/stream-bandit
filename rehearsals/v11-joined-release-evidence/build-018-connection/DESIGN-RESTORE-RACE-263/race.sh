#!/usr/bin/env bash
set -euo pipefail
: "${PG_CONTAINER_ID:?disposable service container required}"
psql_local(){ docker exec -i -e PGAPPNAME=fixed-check "$PG_CONTAINER_ID" psql -X -q -A -t -U postgres -d postgres -v ON_ERROR_STOP=1 "$@"; }
conn(){ local label="$1"; shift; docker exec -i -e PGAPPNAME="$label" "$PG_CONTAINER_ID" psql -X -q -A -t -U postgres -d postgres -v ON_ERROR_STOP=1 "$@"; }
root="rehearsals/v11-joined-release-evidence/build-018-connection"
psql_local < "$root/DESIGN-RESTORE-RACE-263/fixture.sql"
psql_local < "$root/DESIGN-RESTORE-LOCAL-260/restore-design.sql"
out="$(mktemp -d)"; trap 'rm -rf "$out"' EXIT
until_true(){ local sql="$1"; for i in $(seq 1 60); do if [[ "$(psql_local -c "$sql")" == "t" ]]; then return 0; fi; sleep 0.1; done; echo "Required lock observation did not occur"; return 1; }
restore_sql(){ echo "SELECT coalesce(public.sb_v11_restore_saved_design(fixture_id($1),fixture_id($((10+$1))),fixture_id($((20+$1))),2,fixture_id($2),'RESTORE DESIGN ONLY')::text,'DENIED');"; }
wait_sleep(){ until_true "SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE application_name='$1' AND wait_event='PgSleep');"; }
wait_lock(){ until_true "SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE application_name='$1' AND cardinality(pg_blocking_pids(pid))>0);"; }
# A holds the real PostgreSQL transaction open; B must wait on the same owner/site, then see stale revision.
conn restore-race-a -c "BEGIN; SET LOCAL ROLE service_role; $(restore_sql 1 31) SELECT pg_sleep(8); COMMIT;" >"$out/restore-a" & pa=$!
wait_sleep restore-race-a
conn restore-race-b -c "SET ROLE service_role; $(restore_sql 1 32)" >"$out/restore-b" & pb=$!
wait_lock restore-race-b
wait "$pa";wait "$pb"
grep -q '"status": "restored"' "$out/restore-a";grep -qx DENIED "$out/restore-b"
psql_local -c "DO \$\$ BEGIN IF NOT EXISTS(SELECT 1 FROM sb_site_pages WHERE id=fixture_id(11) AND v11_revision=3 AND settings_json=fixture_doc('Old design','Current page')) OR (SELECT count(*) FROM sb_v11_release_candidates WHERE site_id=fixture_id(11))<>2 OR NOT EXISTS(SELECT 1 FROM sb_v11_release_candidates WHERE id=fixture_id(31) AND revision=2 AND snapshot=fixture_doc('Current design','Current page')) OR EXISTS(SELECT 1 FROM sb_v11_release_candidates WHERE id=fixture_id(32)) THEN RAISE EXCEPTION 'restore race invariant failed'; END IF; END \$\$;"
echo "PASS two concurrent same-revision restores: actual lock wait, one restore, one stale denial, exactly one rollback."
# Ordinary current draft CAS update competes with restore and cannot overwrite it after lock release.
conn restore-cas-winner -c "BEGIN; SET LOCAL ROLE service_role; $(restore_sql 2 33) SELECT pg_sleep(8); COMMIT;" >"$out/cas-a" & pa=$!
wait_sleep restore-cas-winner
conn restore-cas-edit -c "WITH changed AS (UPDATE sb_site_pages SET settings_json=fixture_doc('Concurrent edit','Current page'),v11_revision=3 WHERE id=fixture_id(12) AND v11_revision=2 RETURNING 1) SELECT count(*) FROM changed;" >"$out/cas-b" & pb=$!
wait_lock restore-cas-edit
wait "$pa";wait "$pb";grep -q '"status": "restored"' "$out/cas-a";grep -qx 0 "$out/cas-b"
psql_local -c "DO \$\$ BEGIN IF NOT EXISTS(SELECT 1 FROM sb_site_pages WHERE id=fixture_id(12) AND v11_revision=3 AND settings_json=fixture_doc('Old design','Current page')) OR (SELECT count(*) FROM sb_v11_release_candidates WHERE site_id=fixture_id(12))<>2 THEN RAISE EXCEPTION 'normal CAS competing edit invariant failed'; END IF; END \$\$;"
echo "PASS concurrent ordinary draft save waits and stale CAS changes zero rows."
# A normal save wins. Restore must wait then deny stale revision, no candidate inserted.
conn normal-save-winner -c "BEGIN; UPDATE sb_site_pages SET settings_json=fixture_doc('Concurrent edit','Current page'),v11_revision=3 WHERE id=fixture_id(13) AND v11_revision=2; SELECT pg_sleep(8); COMMIT;" >"$out/edit-a" & pa=$!
wait_sleep normal-save-winner
conn restore-stale -c "SET ROLE service_role; $(restore_sql 3 34)" >"$out/edit-b" & pb=$!
wait_lock restore-stale
wait "$pa";wait "$pb";grep -qx DENIED "$out/edit-b"
psql_local -c "DO \$\$ BEGIN IF NOT EXISTS(SELECT 1 FROM sb_site_pages WHERE id=fixture_id(13) AND v11_revision=3 AND settings_json=fixture_doc('Concurrent edit','Current page')) OR (SELECT count(*) FROM sb_v11_release_candidates WHERE site_id=fixture_id(13))<>1 OR EXISTS(SELECT 1 FROM sb_v11_release_candidates WHERE id=fixture_id(34)) THEN RAISE EXCEPTION 'restore stale after edit invariant failed'; END IF; END \$\$;"
echo "PASS ordinary save wins; locked restore detects new revision and does not insert backup."
echo "Native independent PostgreSQL connections; isolated empty-media fixture only."
