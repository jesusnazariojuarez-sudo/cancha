#!/usr/bin/env bash
set -euo pipefail

schema_test_dir="$(mktemp -d /tmp/cancha-postgres.XXXXXX)"
schema_test_port="55439"

cleanup() {
  if [ -f "$schema_test_dir/postmaster.pid" ]; then
    pg_ctl -D "$schema_test_dir" -m fast stop >/dev/null
  fi
}
trap cleanup EXIT

initdb -D "$schema_test_dir" --auth=trust --no-locale >/dev/null
pg_ctl -D "$schema_test_dir" -o "-p $schema_test_port -k $schema_test_dir" -w start >/dev/null
createdb -h "$schema_test_dir" -p "$schema_test_port" cancha_schema_test
psql -v ON_ERROR_STOP=1 -h "$schema_test_dir" -p "$schema_test_port" -d cancha_schema_test \
  -f tests/sql/supabase-stubs.sql \
  -f supabase-schema.sql \
  -f tests/sql/security-smoke.sql \
  -f tests/sql/behavior-smoke.sql

echo "Schema SQL, security and behavior smoke tests passed."
