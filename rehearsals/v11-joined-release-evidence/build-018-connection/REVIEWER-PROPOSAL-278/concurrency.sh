#!/usr/bin/env bash
set -euo pipefail
psql -X -v ON_ERROR_STOP=1 -f concurrency-fixture.sql
q(){ psql -X -qAt -v ON_ERROR_STOP=1 -c "$1"; }
OWNER=11111111-1111-4111-8111-111111111111
SITE=33333333-3333-4333-8333-333333333333
MEMBER=44444444-4444-4444-8444-444444444444
CHANNEL=55555555-5555-4555-8555-555555555555
save(){ echo "select public.sb_v11_save_reviewer_proposal('$OWNER','$SITE','$MEMBER',$1,$2,'$CHANNEL',1,$3)"; }
binding(){ echo "select public.sb_v11_review_site_binding('$OWNER','$CHANNEL','$SITE','save',$1,$2)"; }
read="select public.sb_v11_read_reviewer_proposal('$OWNER','$SITE','$MEMBER',1)"
wait_query(){ local sql="$1"; for i in $(seq 1 80); do [[ "$(q "$sql")" == t ]] && return 0; sleep .1; done; echo 'Expected lock absent' >&2; return 1; }
holding(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='holding' and wait_event='PgSleep')"; }
blocked(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='competing' and wait_event_type='Lock' and cardinality(pg_blocking_pids(pid))>0)"; }
race(){ PGAPPNAME=holding psql -X -qAt -v ON_ERROR_STOP=1 -c "begin; $1; select pg_sleep(3); commit;" >hold.log 2>&1 & h=$!;holding
 PGAPPNAME=competing psql -X -qAt -v ON_ERROR_STOP=1 -c "$2" >compete.log 2>&1 & c=$!;blocked;wait "$h";wait "$c"; }
race "$(binding 1 false)" "$(save 1 0 1)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q 'select count(*) from sb_v11_creator_reviewer_proposals')" == 0 ]]
echo 'PASS binding withdrawal wins; stale consent cannot save proposal'
q "$(binding 2 true)" >/dev/null
race "$(save 1 0 3)" "$(binding 3 false)"
[[ "$(q "$read ->> 'stale'")" == true ]];[[ "$(q "$read -> 'proposal' ->> 'bindingRevision'")" == 3 ]]
echo 'PASS proposal saves first; subsequent withdrawal makes it stale'
q "$(binding 4 true)" >/dev/null
race "$(save 1 1 5)" "$(save 1 1 5)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q "$read ->> 'proposalRevision'")" == 2 ]]
echo 'PASS concurrent identical proposal CAS wins only once'
race "select public.sb_v11_transition_creator_membership('$OWNER','$SITE','$MEMBER',1,'suspend')" "$(save 1 2 5)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q "select draft_status from sb_v11_creator_memberships")" == Suspended ]]
echo 'PASS membership suspension wins; stale selection refused'
