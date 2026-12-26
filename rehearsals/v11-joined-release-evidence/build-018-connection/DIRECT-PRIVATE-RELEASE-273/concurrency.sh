#!/usr/bin/env bash
set -euo pipefail
psql -X -v ON_ERROR_STOP=1 -f concurrency-fixture.sql
q(){ psql -X -qAt -v ON_ERROR_STOP=1 -c "$1"; }
MOV=22222222-2222-4222-8222-222222222222
SITE=33333333-3333-4333-8333-333333333333
OWNER=11111111-1111-4111-8111-111111111111
PAGE=44444444-4444-4444-8444-444444444444
BLOCK=55555555-5555-4555-8555-555555555555
CID=66666666-6666-4666-8666-666666666666
DOC="{\"design\":{},\"forms\":[],\"pages\":[{\"id\":\"$PAGE\",\"mode\":\"video\",\"blocks\":[{\"id\":\"$BLOCK\",\"type\":\"draft-video\",\"sourceId\":\"$MOV\"}]}]}"
q "update sb_site_pages set settings_json='$DOC',v11_revision=2 where id='$SITE'"
capture="select public.sb_v11_capture_release_candidate('$OWNER','$SITE',2,'$CID')"
remove="update sb_movies set tags=array_append(tags,'__sb_v11_private_removed_v1') where id='$MOV'"
restore="update sb_movies set tags=array['__sb_v11_owner_upload_v1'] where id='$MOV';update sb_profiles set account_status='active' where id='$OWNER'"
wait_query(){ local sql="$1"; for i in $(seq 1 80); do [[ "$(q "$sql")" == t ]] && return 0; sleep .1; done; echo 'Expected lock absent' >&2; return 1; }
holding(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='holding' and wait_event='PgSleep')"; }
blocked(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='competing' and wait_event_type='Lock' and cardinality(pg_blocking_pids(pid))>0)"; }
# Remove first: capture waits and returns zero after source removal commits.
PGAPPNAME=holding psql -X -qAt -v ON_ERROR_STOP=1 -c "begin; $remove; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -qAt -v ON_ERROR_STOP=1 -c "$capture" > compete.log 2>&1 & c=$!
blocked; wait "$h"; wait "$c"
[[ "$(cat compete.log)" == 0 ]]; [[ "$(q 'select count(*) from sb_v11_release_candidates')" == 0 ]]
echo 'PASS removal commits first: capture waits then refuses'
q "$restore"
# Capture first: removing source waits; committed immutable source reference preserved.
PGAPPNAME=holding psql -X -qAt -v ON_ERROR_STOP=1 -c "begin; $capture; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -qAt -v ON_ERROR_STOP=1 -c "$remove" > compete.log 2>&1 & c=$!
blocked; wait "$h"; wait "$c"
[[ "$(q 'select count(*) from sb_v11_release_candidates')" == 1 ]]
[[ "$(q "select group_manifest->'groups'->0->>'kind' from sb_v11_release_candidates")" == private-video ]]
[[ "$(q "select group_manifest->'groups'->0->'titles'->0->>'sourceVersion' ~ '^[0-9a-f]{64}$' from sb_v11_release_candidates")" == t ]]
[[ "$(q "select public.sb_v11_check_release_candidate('$OWNER','$SITE','$CID')->>'comparison'")" == mismatch ]]
[[ "$(q "select public.sb_v11_release_source_checks('$OWNER','$SITE','$CID')->'sourceChecks'->'groups'->0->'titles'->>0")" == unavailable ]]
echo 'PASS capture commits first: source removal waits; frozen source retained and later unavailable'
# Synthetic cleanup only; for the suspension race no candidate should be newly captured.
q "delete from sb_v11_release_candidates where id='$CID'; $restore"
PGAPPNAME=holding psql -X -qAt -v ON_ERROR_STOP=1 -c "begin; update sb_profiles set account_status='suspended' where id='$OWNER'; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -qAt -v ON_ERROR_STOP=1 -c "$capture" > compete.log 2>&1 & c=$!
blocked; wait "$h"; wait "$c"
[[ "$(cat compete.log)" == 0 ]]; [[ "$(q 'select count(*) from sb_v11_release_candidates')" == 0 ]]
echo 'PASS account suspension commits first: capture waits then refuses'
