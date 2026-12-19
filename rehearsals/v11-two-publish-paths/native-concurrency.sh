#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
[[ "${PGHOST:-}" == '127.0.0.1' && "${PGDATABASE:-}" == 'v11_publish_rehearsal' ]] || { echo 'Refusing to use a nonlocal or non-test database.'; exit 1; }
pg=(psql -X -q -v ON_ERROR_STOP=1 -At)
work=$(mktemp -d)
a= b=
cleanup() {
  touch "$work/release" 2>/dev/null || :
  [[ -z "$a" ]] || kill "$a" 2>/dev/null || :
  [[ -z "$b" ]] || kill "$b" 2>/dev/null || :
  rm -rf "$work"
}
trap cleanup EXIT
"${pg[@]}" -f publisher.sql -f entry-points.sql
"${pg[@]}" <<'SQL'
insert into sb_v11_publish_rehearsal.publishers values ('00000000-0000-4000-8000-000000000001',true),('00000000-0000-4000-8000-000000000002',true);
insert into sb_v11_publish_rehearsal.reviewer values ('00000000-0000-4000-8000-000000000002');
insert into sb_v11_publish_rehearsal.draft values
 ('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000001',1,'mux-upload','synthetic-upload','mux:one',true,'Coast',2026),
 ('00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000002',1,'review-queue','00000000-0000-4000-8000-000000000021','mux:one',true,'Coast',2026),
 ('00000000-0000-4000-8000-000000000013','00000000-0000-4000-8000-000000000001',1,'existing-source','synthetic-link','mux:two',true,'Matinee',2026),
 ('00000000-0000-4000-8000-000000000014','00000000-0000-4000-8000-000000000002',1,'review-queue','00000000-0000-4000-8000-000000000022','mux:different',true,'Matinee',2026);
insert into sb_v11_publish_rehearsal.review_item(id,draft_id,reviewer_id) values
 ('00000000-0000-4000-8000-000000000021','00000000-0000-4000-8000-000000000012','00000000-0000-4000-8000-000000000002'),
 ('00000000-0000-4000-8000-000000000022','00000000-0000-4000-8000-000000000014','00000000-0000-4000-8000-000000000002');
SQL
export SB_READY="$work/ready" SB_RELEASE="$work/release"
race() {
  local draft="$1" item="$2" result="$3"
  rm -f "$SB_READY" "$SB_RELEASE"
  PGAPPNAME=v11_media_session "${pg[@]}" -v draft="$draft" >"$work/a.out" 2>"$work/a.err" <<'SQL' &
begin;
set local statement_timeout='20s';
select sb_v11_publish_rehearsal.publish_library('00000000-0000-4000-8000-000000000001',:'draft',:'draft',1)->>'status';
\! test -n "$SB_READY" && touch "$SB_READY"
\! for i in $(seq 1 120); do [ ! -e "$SB_RELEASE" ] || break; sleep 0.10; done
commit;
SQL
  a=$!
  for ((i=0;i<100;i++)); do
    [[ ! -f "$SB_READY" ]] || break
    kill -0 "$a" 2>/dev/null || { cat "$work/a.err"; return 1; }
    sleep 0.08
  done
  [[ -f "$SB_READY" ]] || { cat "$work/a.err"; return 1; }
  PGAPPNAME=v11_review_session "${pg[@]}" -v item="$item" >"$work/b.out" 2>"$work/b.err" <<'SQL' &
set lock_timeout='18s'; set statement_timeout='20s';
select sb_v11_publish_rehearsal.review_decide('00000000-0000-4000-8000-000000000002',:'item',:'item',1,'approve-publish')->>'status';
SQL
  b=$!
  local lock=''
  for ((i=0;i<80;i++)); do
    lock=$("${pg[@]}" -c "select count(*) from pg_stat_activity where application_name='v11_review_session' and wait_event_type='Lock'")
    [[ "$lock" != 1 ]] || break
    kill -0 "$b" 2>/dev/null || { cat "$work/b.err"; break; }
    sleep 0.08
  done
  [[ "$lock" == 1 ]] || { echo 'Did not observe Review Queue waiting on a real PostgreSQL lock.'; return 1; }
  touch "$SB_RELEASE"
  wait "$a" || { cat "$work/a.err"; return 1; }
  a=''
  wait "$b" || { cat "$work/b.err"; return 1; }
  b=''
  [[ $(cat "$work/a.out") == 'published' ]]
  [[ $(cat "$work/b.out") == "$result" ]]
  echo "PASS both native sessions overlapped; Media Library published; Review Queue returned $result."
}
race 00000000-0000-4000-8000-000000000011 00000000-0000-4000-8000-000000000021 existing
race 00000000-0000-4000-8000-000000000013 00000000-0000-4000-8000-000000000022 review_required
[[ $("${pg[@]}" -c 'select count(*) from sb_v11_publish_rehearsal.catalogue') == 2 ]]
[[ $("${pg[@]}" -c 'select count(*) from sb_v11_publish_rehearsal.publication_receipt') == 2 ]]
[[ $("${pg[@]}" -c "select count(*) from sb_v11_publish_rehearsal.review_item i join sb_v11_publish_rehearsal.catalogue c on c.id=i.catalogue_id where i.review_state='published' and c.verified_source='mux:one'") == 1 ]]
echo 'PASS one catalogue row per real race, two receipts total, and the first submission linked to the exact reused row.'
