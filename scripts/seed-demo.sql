-- Datos de demostración para los screenshots de la ficha y para App Review.
--
--   Pégalo completo en el SQL Editor de Supabase.
--
-- ────────────────────────────────────────────────────────────────────────────
-- REQUISITO PREVIO: las tres cuentas demo tienen que existir ya.
--
-- Créalas por el flujo normal de registro en https://acanchaapp.site/registro y
-- confirma sus correos. Los pasos exactos están al final de este archivo.
--
-- Este script NO crea usuarios ni contraseñas: las credenciales las eliges tú y
-- no se escriben en el repositorio. El script sólo las busca por correo y falla
-- ruidosamente si falta alguna.
-- ────────────────────────────────────────────────────────────────────────────
--
-- ⚠ ORDEN DE LAS PRUEBAS — EL CUPO DE CORREO ES EL RECURSO ESCASO
--
-- Mientras no haya SMTP propio, Supabase envía con su servidor compartido:
-- **~4 correos por hora**, y suelen caer en spam. Cada alta demo consume uno, y
-- cada intento de recuperación de contraseña, otro.
--
-- Por eso, HAZ LA PRUEBA DEL DEEP LINK acancha://auth/actualizar-contrasena
-- ANTES de registrar estas tres cuentas. Es la prueba que más se rompe y la que
-- más veces hay que repetir; si primero gastas el cupo dando de alta la demo, te
-- quedas sin correos justo cuando los necesitas, y el fallo se parece mucho a un
-- deep link roto sin serlo.
--
-- Orden recomendado:
--   1. Deep link de recuperación, con la cuenta que ya tienes confirmada.
--   2. Esperar a que el cupo se reponga.
--   3. Registrar las tres cuentas demo (3 correos) y confirmarlas.
--   4. Ejecutar este archivo.
--
-- Si un correo no llega, mira Authentication → Logs en Supabase antes de
-- reintentar: ahí se distingue "no se envió" de "se envió y no llegó".
-- Configurar Resend elimina este problema por completo.
-- ────────────────────────────────────────────────────────────────────────────
--
-- QUÉ CREA
--
--   · 2 clubes de DEMOSTRACIÓN, con nombres inequívocamente ficticios para que
--     nadie los confunda con un negocio real de Acapulco. Éstos sí van activos y
--     verificados: son lo que el revisor de Apple necesita poder abrir y reservar.
--   · 5 canchas con precios y horarios coherentes.
--   · Reservas repartidas en el pasado y el futuro, para que el historial y las
--     próximas reservas no salgan vacíos.
--   · 3 partidos confirmados, para que el ranking tenga ELO distinto de la línea
--     base y el historial muestre resultados.
--
-- IDEMPOTENTE: se puede ejecutar dos veces. Los clubes se identifican por
-- (nombre, zona) y el resto de filas se borra y recrea a partir de ellos.
--
-- NO EJECUTAR MÁS DE UNA VEZ SIN LEER: al recrear los partidos, el ELO se vuelve
-- a aplicar. El script lo resuelve reponiendo el ELO base antes de insertar.

begin;

create unique index if not exists clubs_nombre_zona_key
  on public.clubs (nombre, zona);

do $$
declare
  v_jugador   uuid;
  v_rival     uuid;
  v_admin     uuid;
  v_club_a    uuid;
  v_club_b    uuid;
  v_cancha_a1 uuid;
  v_cancha_a2 uuid;
  v_cancha_b1 uuid;
  v_open_match uuid;
  v_hoy       date := public.local_today();
begin
  -- ── 1. Localizar las cuentas demo ───────────────────────────────────────
  select id into v_jugador from public.profiles where email = 'acanchaapp+demo.jugador@gmail.com';
  select id into v_rival   from public.profiles where email = 'acanchaapp+demo.rival@gmail.com';
  select id into v_admin   from public.profiles where email = 'acanchaapp+demo.club@gmail.com';

  if v_jugador is null or v_rival is null or v_admin is null then
    raise exception E'Faltan cuentas demo. Regístralas primero en /registro y confirma sus correos:\n  acanchaapp+demo.jugador@gmail.com  → %\n  acanchaapp+demo.rival@gmail.com    → %\n  acanchaapp+demo.club@gmail.com     → %',
      coalesce(v_jugador::text, 'AUSENTE'),
      coalesce(v_rival::text,   'AUSENTE'),
      coalesce(v_admin::text,   'AUSENTE');
  end if;

  -- ── 2. Clubes de demostración ───────────────────────────────────────────
  -- Los nombres llevan "Demo" delante a propósito: si una captura se filtra o
  -- alguien abre la base, tiene que ser obvio que no es un negocio real.
  insert into public.clubs (nombre, zona, descripcion, direccion, telefono, precio_base,
                            horario_abre, horario_cierra, amenidades, activo, verificado, admin_id)
  values
    ('Club Demo Acancha Norte', 'Zona Demo',
     'Club de demostración de Acancha. No es un negocio real: existe para pruebas y para la revisión de las tiendas.',
     'Domicilio de demostración 100, Zona Demo', '+527440000001', 320,
     '07:00', '22:00', array['Estacionamiento', 'Vestidores', 'Cafetería'], true, true, v_admin),
    ('Club Demo Acancha Sur', 'Zona Demo',
     'Club de demostración de Acancha. No es un negocio real: existe para pruebas y para la revisión de las tiendas.',
     'Domicilio de demostración 200, Zona Demo', '+527440000002', 280,
     '08:00', '23:00', array['Estacionamiento', 'Iluminación nocturna'], true, true, v_admin)
  on conflict (nombre, zona) do update
    set descripcion    = excluded.descripcion,
        direccion      = excluded.direccion,
        telefono       = excluded.telefono,
        precio_base    = excluded.precio_base,
        horario_abre   = excluded.horario_abre,
        horario_cierra = excluded.horario_cierra,
        amenidades     = excluded.amenidades,
        activo         = true,
        verificado     = true,
        admin_id       = excluded.admin_id,
        updated_at     = now();

  select id into v_club_a from public.clubs where nombre = 'Club Demo Acancha Norte' and zona = 'Zona Demo';
  select id into v_club_b from public.clubs where nombre = 'Club Demo Acancha Sur'   and zona = 'Zona Demo';

  -- ── 3. Limpiar lo derivado, para poder reejecutar ───────────────────────
  delete from public.open_match_players
   where open_match_id in (select id from public.open_matches where club_id in (v_club_a, v_club_b));
  delete from public.open_matches  where club_id in (v_club_a, v_club_b);
  delete from public.tournament_players
   where tournament_id in (select id from public.tournaments where club_id in (v_club_a, v_club_b));
  delete from public.tournaments   where club_id in (v_club_a, v_club_b);
  delete from public.matches
   where cancha_id in (select id from public.canchas where club_id in (v_club_a, v_club_b));
  delete from public.reservations where club_id in (v_club_a, v_club_b);
  delete from public.canchas       where club_id in (v_club_a, v_club_b);

  -- Reponer el ELO base para que reejecutar no lo acumule.
  update public.profiles set elo = 1000, wins = 0, losses = 0
   where id in (v_jugador, v_rival);

  -- ── 4. Canchas ──────────────────────────────────────────────────────────
  insert into public.canchas (club_id, nombre, superficie, techada, iluminacion, precio_hora, precio_offpeak)
  values
    (v_club_a, 'Cancha 1', 'Cristal', true,  true, 400, 300),
    (v_club_a, 'Cancha 2', 'Cristal', true,  true, 400, 300),
    (v_club_a, 'Cancha 3', 'Muro',    false, true, 320, 240),
    (v_club_b, 'Cancha 1', 'Cristal', false, true, 350, 260),
    (v_club_b, 'Cancha 2', 'Cristal', false, true, 350, 260);

  select id into v_cancha_a1 from public.canchas where club_id = v_club_a and nombre = 'Cancha 1';
  select id into v_cancha_a2 from public.canchas where club_id = v_club_a and nombre = 'Cancha 2';
  select id into v_cancha_b1 from public.canchas where club_id = v_club_b and nombre = 'Cancha 1';

  -- ── 5. Reservas ─────────────────────────────────────────────────────────
  -- Futuras para "Próximas reservas"; pasadas para el historial. Ninguna pagada:
  -- la app no cobra, y una reserva marcada como pagada contaría algo falso.
  insert into public.reservations (cancha_id, club_id, player_id, partner_id, fecha, hora_inicio, hora_fin,
                                   duracion_hrs, precio_total, precio_pp, status)
  values
    (v_cancha_a1, v_club_a, v_jugador, v_rival,   v_hoy + 1, '18:00', '19:30', 1.5, 600, 300, 'confirmed'),
    (v_cancha_b1, v_club_b, v_jugador, null,      v_hoy + 3, '09:00', '10:00', 1.0, 260, null, 'pending'),
    (v_cancha_a2, v_club_a, v_rival,   v_jugador, v_hoy + 5, '20:00', '21:00', 1.0, 400, 200, 'confirmed'),
    (v_cancha_a1, v_club_a, v_jugador, v_rival,   v_hoy - 7, '19:00', '20:00', 1.0, 400, 200, 'completed'),
    (v_cancha_b1, v_club_b, v_jugador, v_rival,   v_hoy - 14,'08:00', '09:00', 1.0, 260, 130, 'completed');

  -- ── 6. Partidos confirmados ─────────────────────────────────────────────
  -- Se insertan ya confirmados y verificados. El trigger de ELO actúa sobre la
  -- transición a 'confirmed', así que estas filas mueven el ranking igual que
  -- un resultado real.
  insert into public.matches (player1_id, player2_id, winner_id, cancha_id, fecha, sets, status)
  values
    (v_jugador, v_rival, v_jugador, v_cancha_a1, v_hoy - 7,  '[[6,4],[6,3]]'::jsonb,        'pending'),
    (v_rival, v_jugador, v_rival,   v_cancha_b1, v_hoy - 14, '[[7,5],[4,6],[6,2]]'::jsonb,  'pending'),
    (v_jugador, v_rival, v_jugador, v_cancha_a2, v_hoy - 21, '[[6,2],[6,1]]'::jsonb,        'pending');

  update public.matches
     set status = 'confirmed'
   where status = 'pending'
     and cancha_id in (select id from public.canchas where club_id in (v_club_a, v_club_b));

  -- ── 7. Torneo abierto ───────────────────────────────────────────────────
  -- La descripción de la ficha promete "explorar encuentros abiertos y torneos".
  -- Sin estas dos filas el revisor abre dos pantallas vacías y la app se lee
  -- como incompleta, que es motivo de rechazo bajo App Completeness.
  --
  -- inscripcion = 0 a propósito: la app no cobra nada. Un torneo con cuota
  -- afirmaría un flujo de pago que no existe.
  insert into public.tournaments (club_id, organizer_id, nombre, descripcion, formato,
                                  fecha_inicio, fecha_fin, nivel_min, nivel_max,
                                  max_players, inscripcion, premio, status)
  values (v_club_a, v_admin,
          'Torneo Demo Acancha · Americano de verano',
          'Torneo de demostración para pruebas y revisión de tiendas. No es un evento real y no requiere pago.',
          'Americano', v_hoy + 12, v_hoy + 13, 3.0, 6.0, 16, 0,
          'Reconocimiento simbólico. Sin premio en efectivo.', 'open');

  -- ── 8. Open match con cupo libre ────────────────────────────────────────
  -- Organiza Mariana y ya se apuntó una persona, así que se ve con actividad y
  -- aún deja hueco: el revisor, entrando como Diego, puede unirse y ejercitar
  -- join_open_match de verdad. Si el organizador fuera Diego, el RPC lo
  -- rechazaría con "Ya eres el organizador" y parecería un fallo.
  insert into public.open_matches (organizer_id, club_id, fecha, hora, nivel_min, nivel_max,
                                   modo, spots_total, spots_libres, costo_pp, status)
  values (v_rival, v_club_b, v_hoy + 4, '19:00', 3.5, 5.5, 'Ambos', 3, 2, 130, 'open')
  returning id into v_open_match;

  insert into public.open_match_players (open_match_id, player_id)
  values (v_open_match, v_admin);

  raise notice 'Demo lista: 2 clubes, 5 canchas, 5 reservas, 3 partidos, 1 torneo, 1 open match.';
end;
$$;

commit;

-- ── Verificación ────────────────────────────────────────────────────────────
select
  (select count(*) from public.clubs where zona = 'Zona Demo')                    as clubes_demo,
  (select count(*) from public.canchas c join public.clubs cl on cl.id = c.club_id
    where cl.zona = 'Zona Demo')                                                  as canchas,
  (select count(*) from public.reservations r join public.clubs cl on cl.id = r.club_id
    where cl.zona = 'Zona Demo')                                                  as reservas,
  (select count(*) from public.matches where status = 'confirmed')                as partidos_confirmados,
  (select count(*) from public.tournaments t join public.clubs cl on cl.id = t.club_id
    where cl.zona = 'Zona Demo' and t.status = 'open')                            as torneos_abiertos,
  (select count(*) from public.open_matches o join public.clubs cl on cl.id = o.club_id
    where cl.zona = 'Zona Demo' and o.status = 'open' and o.spots_libres > 0)     as open_con_cupo,
  (select string_agg(email || '=' || elo, ', ' order by elo desc)
     from public.profiles where email like 'acanchaapp+demo.%@gmail.com')              as elo_demo;

-- ════════════════════════════════════════════════════════════════════════════
-- CÓMO CREAR LAS TRES CUENTAS DEMO
--
-- Hazlo tú por el flujo normal, para que el alta pase por los mismos triggers y
-- validaciones que una cuenta real. Elige contraseñas tú: no las escribas en el
-- repositorio, y guárdalas en tu gestor. Las vas a necesitar para el campo
-- "App Review Information" de App Store Connect.
--
-- 1. En https://acanchaapp.site/registro crea, una por una:
--
--      acanchaapp+demo.jugador@gmail.com   nombre: Jugador Demo
--      acanchaapp+demo.rival@gmail.com     nombre: Rival Demo
--      acanchaapp+demo.club@gmail.com      nombre: Club Demo
--
--    Deja marcada la opción "La persona jugadora administra su propia cuenta".
--
-- 2. Confirma los tres correos. Ojo con el SMTP compartido de Supabase: ~4
--    correos por hora. Si el tercero no llega, espera antes de reintentar.
--
-- 3. Asigna el rol de administrador de club al tercero:
--
--      update public.profiles set role = 'club_admin'
--       where email = 'acanchaapp+demo.club@gmail.com';
--
--    Los otros dos se quedan como 'player', que es lo correcto: el revisor debe
--    ver la app como la ve un usuario normal.
--
-- 4. Ejecuta este archivo.
--
-- Para el superadmin NO crees una cuenta demo: usa la tuya. Dar acceso de
-- superadmin a un revisor externo expondría la gestión de todos los clubes.
-- Si App Review pide ver el panel de administración, se le da la cuenta
-- club_admin, que es la que corresponde al rol que documenta la ficha.
--
-- ── CUARTA CUENTA: la que el revisor va a destruir ──────────────────────────
--
-- Apple exige comprobar la eliminación de cuenta desde dentro de la app, y esa
-- prueba BORRA la cuenta. Si el revisor la hace con demo.jugador, se lleva por
-- delante los partidos, las reservas y medio ranking, y la siguiente pantalla
-- que abra estará vacía. Por eso va una cuenta aparte, desechable:
--
--   acanchaapp+demo.borrar@gmail.com
--
-- Créala igual que las otras: Authentication → Users → Add user → Create new
-- user, con **Auto Confirm User** marcado. Misma contraseña que las demás para
-- no confundirte al pegarla en App Store Connect.
--
-- Después, sólo el nombre:
--
--   update public.profiles set nombre = 'Cuenta de prueba'
--    where email = 'acanchaapp+demo.borrar@gmail.com';
--
-- NO le asignes rol, ni la metas en este seed, ni le crees datos. Cuanto más
-- vacía, mejor: su único trabajo es desaparecer.
--
-- Este script NO la busca ni falla si no existe, precisamente porque está
-- pensada para dejar de existir. Si el revisor la borra y hay que repetir la
-- prueba, se vuelve a crear en un minuto por el mismo camino.
--
-- En App Store Connect va en las notas del revisor, no en el campo de usuario y
-- contraseña: ese campo es para la cuenta con la que se revisa la app.
-- ════════════════════════════════════════════════════════════════════════════
