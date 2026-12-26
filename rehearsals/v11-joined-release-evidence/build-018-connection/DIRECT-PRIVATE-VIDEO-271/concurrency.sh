#!/usr/bin/env bash
set -euo pipefail
psql -X -v ON_ERROR_STOP=1 -f concurrency-fixture.sql
q(){ psql -X -qAt -v ON_ERROR_STOP=1 -c "$1"; }
MOV=22222222-2222-4222-8222-222222222222
SITE=33333333-3333-4333-8333-333333333333
OWNER=11111111-1111-4111-8111-111111111111
PAGE=44444444-4444-4444-8444-444444444444
BLOCK=55555555-5555-4555-8555-555555555555
DOC="{\"forms\":[],\"pages\":[{\"id\":\"$PAGE\",\"mode\":\"video\",\"blocks\":[{\"id\":\"$BLOCK\",\"type\":\"draft-video\",\"sourceId\":\"$MOV\"}]}]}"
place="update sb_site_pages set settings_json='$DOC',v11_revision=v11_revision+1 where id='$SITE'"
remove="update sb_movies set tags=array_append(tags,'__sb_v11_private_removed_v1') where id='$MOV'"
reset="update sb_movies set tags=array['__sb_v11_owner_upload_v1'] where id='$MOV';update sb_profiles set account_status='active' where id='$OWNER';update sb_site_pages set settings_json='{\"forms\":[],\"pages\":[]}',v11_revision=1 where id='$SITE'"
wait_query(){ local sql="$1"; for i in $(seq 1 80); do [[ "$(q "$sql")" == t ]] && return 0; sleep .1; done; echo 'Expected lock state absent' >&2; return 1; }
holding(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='holding' and wait_event='PgSleep')"; }
blocked(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='competing' and wait_event_type='Lock' and cardinality(pg_blocking_pids(pid))>0)"; }
# Run the removal first and prove the candidate waits then refuses on new row state.
PGAPPNAME=holding psql -X -v ON_ERROR_STOP=1 -c "begin; $remove; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -v ON_ERROR_STOP=1 -c "$place" > compete.log 2>&1 & c=$!
blocked
wait "$h"
if wait "$c"; then cat compete.log; echo 'race accepted removed source'; exit 1; fi
grep -q 'Private video unavailable' compete.log
[[ "$(q "select v11_revision from sb_site_pages where id='$SITE'")" == 1 ]]
echo 'PASS removal commits first: blocked placement rechecks exact source and refuses'
q "$reset"
# Placement first; source removal must wait. After it commits, stale placement is retained but exact read is unavailable.
PGAPPNAME=holding psql -X -v ON_ERROR_STOP=1 -c "begin; $place; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -v ON_ERROR_STOP=1 -c "$remove" > compete.log 2>&1 & c=$!
blocked
wait "$h"; wait "$c"
[[ "$(q "select v11_revision from sb_site_pages where id='$SITE'")" == 2 ]]
[[ "$(q "select public.sb_v11_read_saved_private_video('$OWNER','$SITE',2,'$PAGE','$BLOCK') is null")" == t ]]
echo 'PASS placement commits first: removal waits, exact saved read then refuses stale source'
q "$reset"
# Account suspension first; placement waits and then fails the same active actor condition.
PGAPPNAME=holding psql -X -v ON_ERROR_STOP=1 -c "begin; update sb_profiles set account_status='suspended' where id='$OWNER'; select pg_sleep(4); commit;" > hold.log 2>&1 & h=$!
holding
PGAPPNAME=competing psql -X -v ON_ERROR_STOP=1 -c "$place" > compete.log 2>&1 & c=$!
blocked
wait "$h"
if wait "$c"; then cat compete.log; echo 'race accepted suspended owner'; exit 1; fi
grep -q 'Private video owner inactive' compete.log
[[ "$(q "select v11_revision from sb_site_pages where id='$SITE'")" == 1 ]]
echo 'PASS suspension commits first: blocked placement rechecks actor and refuses'
q "$reset"
