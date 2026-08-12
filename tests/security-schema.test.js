import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const schema = await readFile(new URL('../supabase-schema.sql', import.meta.url), 'utf8')

test('all application tables enable RLS', () => {
  const tables = [...schema.matchAll(/create table public\.([a-z_]+)/g)].map((match) => match[1])
  assert.ok(tables.length >= 15)
  for (const table of tables) assert.match(schema, new RegExp(`alter table public\\.${table} enable row level security`))
})

test('protected profile and verified match controls exist', () => {
  assert.match(schema, /create trigger protect_profile_fields before update on public\.profiles/)
  assert.match(schema, /new\.account_holder_type, new\.guardian_name/)
  assert.match(schema, /old\.status = 'pending' and new\.status = 'confirmed'/)
  assert.match(schema, /if v_user <> v_row\.player2_id then raise exception/)
  assert.doesNotMatch(schema, /create policy[^;]+profiles[^;]+using \(true\)/i)
})

test('guardian consent and retention controls are enforced', () => {
  assert.match(schema, /document_type in \('terms', 'privacy', 'community', 'guardian'\)/)
  assert.match(schema, /create or replace function public\.purge_expired_data\(\)/)
  assert.match(schema, /grant execute on function public\.purge_expired_data\(\) to service_role/)
  assert.match(schema, /Las cuentas de menores administradas por tutor no pueden publicarse/)
  assert.match(schema, /Open Match no está disponible para cuentas de menores/)
  assert.match(schema, /Invitaciones no disponibles para cuentas de menores/)
})

test('reservations use overlap protection and service-only payment marking', () => {
  assert.match(schema, /exclude using gist/)
  assert.match(schema, /grant execute on function public\.mark_reservation_paid\(uuid,text,text\) to service_role/)
  assert.doesNotMatch(schema, /grant (?:insert|update)[^;]+public\.reservations[^;]+to authenticated/i)
})

test('sensitive writes are exposed through authenticated RPCs', () => {
  for (const rpc of ['create_reservation', 'confirm_reservation', 'submit_match_result', 'confirm_match_result', 'join_tournament', 'join_open_match']) {
    assert.match(schema, new RegExp(`create or replace function public\\.${rpc}\\(`))
  }
})

test('account deletion relationships have explicit behavior', () => {
  assert.match(schema, /player_id uuid not null references public\.profiles\(id\) on delete cascade/)
  assert.match(schema, /partner_id uuid references public\.profiles\(id\) on delete set null/)
})
