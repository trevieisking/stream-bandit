#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
p="$(cd ../../shared-group-native-races-20261226/node_modules/@embedded-postgres/linux-x64/native && pwd)"
export LD_LIBRARY_PATH="$p/lib"
db="$(mktemp -d "$PWD/fixture-db.XXXXXX")"
test ! -e fixture-pw
python - <<'PY'
import secrets,pathlib
pathlib.Path('fixture-pw').write_text(secrets.token_urlsafe(32)+'\n')
PY
cleanup(){ "$p/bin/pg_ctl" -D "$db" -m fast -w stop >/dev/null 2>&1 || true; rm -f fixture-pw; rm -rf "$db"; }
trap cleanup EXIT
"$p/bin/initdb" -D "$db" -U buddy_fixture --auth=scram-sha-256 --pwfile="$PWD/fixture-pw" --no-locale -E UTF8 >"$db.init.log" 2>&1
"$p/bin/pg_ctl" -D "$db" -l "$db.server.log" -o "-c listen_addresses=127.0.0.1 -c unix_socket_directories='' -p 55442" -w start
node native-studio-mixed-capture-projection727-real-builder-locked.mjs
