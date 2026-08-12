#!/usr/bin/env bash
set -euo pipefail

# En macOS, Postgres aborta el arranque con "postmaster became multithreaded"
# si hereda una locale que obligue a cargar el ICU del sistema.
export LC_ALL=C

schema_test_dir="$(mktemp -d /tmp/cancha-postgres.XXXXXX)"
schema_test_port="55439"
# El superusuario tiene que llamarse postgres: protect_profile_fields() sólo
# permite escribir campos protegidos a postgres, supabase_admin o service_role,
# y los fixtures asignan roles directamente. Sin esto initdb usa el usuario del
# sistema y las pruebas fallan sólo fuera de CI.
schema_test_user="postgres"

cleanup() {
  if [ -f "$schema_test_dir/postmaster.pid" ]; then
    pg_ctl -D "$schema_test_dir" -m fast stop >/dev/null
  fi
}
trap cleanup EXIT

initdb -D "$schema_test_dir" -U "$schema_test_user" --auth=trust --no-locale >/dev/null
pg_ctl -D "$schema_test_dir" -o "-p $schema_test_port -k $schema_test_dir" -w start >/dev/null
createdb -h "$schema_test_dir" -p "$schema_test_port" -U "$schema_test_user" cancha_schema_test
psql -v ON_ERROR_STOP=1 -h "$schema_test_dir" -p "$schema_test_port" -U "$schema_test_user" -d cancha_schema_test \
  -f tests/sql/supabase-stubs.sql \
  -f supabase-schema.sql \
  -f tests/sql/security-smoke.sql \
  -f tests/sql/behavior-smoke.sql

echo "Schema SQL, security and behavior smoke tests passed."
