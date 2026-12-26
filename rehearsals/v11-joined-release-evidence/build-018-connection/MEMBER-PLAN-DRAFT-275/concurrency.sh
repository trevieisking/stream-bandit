#!/usr/bin/env bash
set -euo pipefail
psql -X -v ON_ERROR_STOP=1 -f concurrency-fixture.sql
q(){ psql -X -qAt -v ON_ERROR_STOP=1 -c "$1"; }
OWNER=11111111-1111-4111-8111-111111111111
SITE=33333333-3333-4333-8333-333333333333
MEMBER=44444444-4444-4444-8444-444444444444
TIER=55555555-5555-4555-8555-555555555555
save(){ echo "select public.sb_v11_save_member_plan_draft('$OWNER','$SITE','$MEMBER',$1,$2,$3,'$TIER','month',null)"; }
price(){ echo "select public.sb_v11_save_creator_subscription_drafts('$OWNER','$SITE',$1,'{\"tiers\":[{\"id\":\"$TIER\",\"name\":\"Fictional tier\",\"description\":\"\",\"month\":$2,\"year\":null}],\"deals\":[]}')"; }
read="select public.sb_v11_read_member_plan_draft('$OWNER','$SITE','$MEMBER')"
wait_query(){ local sql="$1"; for i in $(seq 1 80); do [[ "$(q "$sql")" == t ]] && return 0; sleep .1; done; echo 'Expected lock absent' >&2; return 1; }
holding(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='holding' and wait_event='PgSleep')"; }
blocked(){ wait_query "select exists(select 1 from pg_stat_activity where application_name='competing' and wait_event_type='Lock' and cardinality(pg_blocking_pids(pid))>0)"; }
race(){ PGAPPNAME=holding psql -X -qAt -v ON_ERROR_STOP=1 -c "begin; $1; select pg_sleep(3); commit;" >hold.log 2>&1 & h=$!;holding
 PGAPPNAME=competing psql -X -qAt -v ON_ERROR_STOP=1 -c "$2" >compete.log 2>&1 & c=$!;blocked;wait "$h";wait "$c"; }
race "$(price 1 599)" "$(save 1 1 0)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q 'select count(*) from sb_v11_creator_member_plan_drafts')" == 0 ]]
echo 'PASS catalogue writes first; stale quote CAS refused without selection'
race "$(save 1 2 0)" "$(price 2 699)"
[[ "$(cat compete.log)" == 1 ]];[[ "$(q "$read ->> 'stale'")" == true ]];[[ "$(q "$read -> 'quote' ->> 'regularPrice'")" == 599 ]]
echo 'PASS quote first; catalogue waits and old quote stays unchanged and stale'
race "select public.sb_v11_transition_creator_membership('$OWNER','$SITE','$MEMBER',1,'activate')" "$(save 1 3 1)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q "$read ->> 'planRevision'")" == 1 ]]
echo 'PASS member transition first; stale member revision refuses plan update'
race "$(save 2 3 1)" "$(save 2 3 1)"
[[ "$(cat compete.log)" == 0 ]];[[ "$(q "$read ->> 'planRevision'")" == 2 ]];[[ "$(q "$read -> 'quote' ->> 'regularPrice'")" == 699 ]]
[[ "$(q "select draft_status from sb_v11_creator_memberships")" == Active ]];[[ "$(q "select status from sb_site_pages")" == draft ]]
echo 'PASS same plan revision concurrent save exactly one, no extra account/website state changes'
