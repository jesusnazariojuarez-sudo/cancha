-- CANCHA - pruebas de comportamiento en tiempo de ejecución.
--
-- Los tests estáticos de Node sólo revisan el texto del esquema. Este archivo
-- ejecuta los flujos críticos contra PostgreSQL real para detectar defectos que
-- sólo aparecen al ejecutar (casts de enum, RLS que oculta datos necesarios,
-- constraints que revientan durante una actualización, zona horaria, etc.).
--
-- Se ejecuta después de supabase-schema.sql y security-smoke.sql.

-- ── Datos base ──────────────────────────────────────────────────────────────
insert into auth.users(id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'ana@example.test', '{"nombre":"Ana Jugadora","nivel":4,"modo":"Competitivo"}'),
  ('00000000-0000-0000-0000-0000000000b2', 'beto@example.test', '{"nombre":"Beto Jugador","nivel":4,"modo":"Competitivo"}'),
  ('00000000-0000-0000-0000-0000000000c3', 'club@example.test', '{"nombre":"Admin Club"}'),
  ('00000000-0000-0000-0000-0000000000d4', 'root@example.test', '{"nombre":"Superadmin"}');

update public.profiles set role = 'club_admin' where id = '00000000-0000-0000-0000-0000000000c3';
update public.profiles set role = 'superadmin' where id = '00000000-0000-0000-0000-0000000000d4';

insert into public.clubs(id, nombre, zona, admin_id, activo, verificado, horario_abre, horario_cierra)
values ('00000000-0000-0000-0000-0000000000f1', 'Club de Prueba', 'Zona Diamante',
        '00000000-0000-0000-0000-0000000000c3', true, true, '07:00', '22:00');

insert into public.canchas(id, club_id, nombre, precio_hora, precio_offpeak, activa)
values ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000f1', 'Cancha 1', 300, 210, true);

-- ── 1. Reserva atómica y disponibilidad visible para terceros ───────────────
set role authenticated;
set request.jwt.claim.role = 'authenticated';
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

do $$
declare v_reserva public.reservations;
begin
  v_reserva := public.create_reservation(
    '00000000-0000-0000-0000-0000000000e1', public.local_today() + 1, '18:00', '19:00');
  if v_reserva.status <> 'pending' or v_reserva.pagado then
    raise exception 'La reserva no nace pendiente y sin pago';
  end if;
  if v_reserva.precio_total <> 300 then
    raise exception 'Tarifa calculada incorrecta: %', v_reserva.precio_total;
  end if;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';

do $$
declare v_ocupados integer;
begin
  -- Lectura directa: RLS debe seguir ocultando las reservas ajenas.
  select count(*) into v_ocupados from public.reservations
  where cancha_id = '00000000-0000-0000-0000-0000000000e1';
  if v_ocupados <> 0 then
    raise exception 'RLS expone reservas de otras personas';
  end if;

  -- El calendario debe ver el rango ocupado a través del RPC, sin identidad.
  select count(*) into v_ocupados from public.get_cancha_availability(
    '00000000-0000-0000-0000-0000000000e1', public.local_today() + 1);
  if v_ocupados <> 1 then
    raise exception 'get_cancha_availability no reporta el horario ocupado (filas=%)', v_ocupados;
  end if;

  -- Y el traslape debe seguir bloqueado en la base de datos.
  begin
    perform public.create_reservation(
      '00000000-0000-0000-0000-0000000000e1', public.local_today() + 1, '18:00', '19:00');
    raise exception 'Se permitió una doble reserva del mismo horario';
  exception when exclusion_violation then null;
  end;
end $$;

-- ── 2. Resultado con confirmación bilateral y ELO acotado ───────────────────
reset role;
-- Rivales muy cerca del techo del constraint (elo <= 4000): ganar debe truncar
-- en 4000 en lugar de reventar la confirmación con una violación de check.
update public.profiles set elo = 3990 where id = '00000000-0000-0000-0000-0000000000a1';
update public.profiles set elo = 3900 where id = '00000000-0000-0000-0000-0000000000b2';

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

do $$
declare v_match public.matches; v_elo integer;
begin
  v_match := public.submit_match_result(
    '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1',
    '[{"p1":6,"p2":2},{"p1":6,"p2":3}]'::jsonb, public.local_today());
  if v_match.status <> 'pending' or v_match.verificado then
    raise exception 'El resultado no queda pendiente de confirmación';
  end if;

  -- Quien lo envía no puede confirmarlo.
  begin
    perform public.confirm_match_result(v_match.id, true);
    raise exception 'El emisor pudo confirmar su propio resultado';
  exception when insufficient_privilege then null;
  end;

  -- Sin confirmar, el ELO no se mueve.
  select elo into v_elo from public.profiles where id = '00000000-0000-0000-0000-0000000000a1';
  if v_elo <> 3990 then raise exception 'El ELO cambió antes de la confirmación'; end if;

  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';
  v_match := public.confirm_match_result(v_match.id, true);
  if v_match.status <> 'confirmed' or not v_match.verificado then
    raise exception 'La confirmación no marcó el partido como verificado';
  end if;

  -- El ELO se actualiza y respeta el límite superior del constraint (4000).
  select elo into v_elo from public.profiles where id = '00000000-0000-0000-0000-0000000000a1';
  if v_elo <> 4000 then raise exception 'ELO fuera del rango esperado tras ganar: %', v_elo; end if;
  select elo into v_elo from public.profiles where id = '00000000-0000-0000-0000-0000000000b2';
  if v_elo >= 3900 then raise exception 'El perdedor no bajó de ELO: %', v_elo; end if;
end $$;

-- ── 3. Open Match: llenar el último lugar cambia el estado del enum ─────────
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

do $$
declare v_om public.open_matches;
begin
  v_om := public.create_open_match(
    '00000000-0000-0000-0000-0000000000f1', public.local_today() + 2, '19:00',
    3.0, 5.0, 'Competitivo', 1, 150);
  if v_om.spots_libres <> 1 or v_om.status <> 'open' then
    raise exception 'Open Match creado con estado incorrecto';
  end if;

  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';
  perform public.join_open_match(v_om.id);

  select * into v_om from public.open_matches where id = v_om.id;
  if v_om.spots_libres <> 0 or v_om.status <> 'full' then
    raise exception 'Unirse al último lugar no marcó el Open Match como lleno (libres=%, status=%)',
      v_om.spots_libres, v_om.status;
  end if;
end $$;

-- ── 4. Autorización de club: sólo el admin confirma la reserva ──────────────
do $$
declare v_reserva_id uuid;
begin
  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
  select id into v_reserva_id from public.reservations limit 1;

  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';
  begin
    perform public.confirm_reservation(v_reserva_id);
    raise exception 'Un jugador ajeno pudo confirmar una reserva';
  exception when insufficient_privilege then null;
  end;

  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c3';
  if (public.confirm_reservation(v_reserva_id)).status <> 'confirmed' then
    raise exception 'El administrador del club no pudo confirmar la reserva';
  end if;
end $$;

-- ── 5. Estadísticas administrativas restringidas a superadmin ──────────────
do $$
begin
  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
  begin
    perform public.get_club_stats();
    raise exception 'Un jugador pudo leer las métricas administrativas';
  exception when insufficient_privilege then null;
  end;

  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d4';
  if (select count(*) from public.get_club_stats()) <> 1 then
    raise exception 'El superadministrador no obtuvo las métricas de clubes';
  end if;
end $$;

-- ── 6. Marcador de pádel inválido y participantes inválidos ────────────────
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';

do $$
begin
  begin
    perform public.submit_match_result(
      '00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-0000000000a1',
      '[{"p1":9,"p2":1},{"p1":6,"p2":3}]'::jsonb, public.local_today());
    raise exception 'Se aceptó un marcador de pádel imposible';
  exception when others then
    if sqlstate not in ('22023') then raise; end if;
  end;

  begin
    perform public.submit_match_result(
      '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000a1',
      '[{"p1":6,"p2":2},{"p1":6,"p2":3}]'::jsonb, public.local_today());
    raise exception 'Se aceptó un partido contra uno mismo';
  exception when others then
    if sqlstate not in ('22023') then raise; end if;
  end;
end $$;

-- ── 7. Ranking sólo con perfiles públicos ──────────────────────────────────
do $$
declare v_filas integer;
begin
  select count(*) into v_filas from public.ranking_competitivo;
  if v_filas <> 0 then raise exception 'El ranking expone perfiles no públicos'; end if;

  reset role;
  update public.profiles set public_profile = true where id = '00000000-0000-0000-0000-0000000000a1';
  set role authenticated;
  set request.jwt.claim.role = 'authenticated';
  set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';

  select count(*) into v_filas from public.ranking_competitivo;
  if v_filas <> 1 then raise exception 'El ranking no muestra el perfil habilitado'; end if;
end $$;

reset role;

do $$
begin
  raise notice 'Behavior smoke tests: OK';
end $$;
