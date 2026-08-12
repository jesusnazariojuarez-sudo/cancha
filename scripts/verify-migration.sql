-- Verificación posterior a aplicar la migración inicial en el proyecto de
-- producción. Funciona en los dos sitios, sin metacomandos de psql:
--
--   · SQL Editor de Supabase: pega el archivo completo y ejecuta.
--   · Terminal: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/verify-migration.sql
--
-- No escribe nada, sólo mira. Si algo no cuadra lanza una excepción con el
-- detalle; si todo está bien, devuelve una tabla de resumen.
--
-- Nota sobre el conteo de funciones: `select count(*) from pg_proc where
-- pronamespace = 'public'::regnamespace` devuelve unas 280, no 22, porque
-- pgcrypto, pg_trgm y btree_gist instalan las suyas en public. Aquí se
-- excluyen los objetos que pertenecen a una extensión (pg_depend.deptype='e')
-- para contar sólo las de la aplicación.

do $$
declare
  v_tablas        int;
  v_funciones     int;
  v_politicas     int;
  v_sin_rls       text;
  v_sin_politica  text;
  v_faltantes     text;
  v_tz_ok         boolean;
  v_fallos        text := '';
begin
  select count(*) into v_tablas
  from pg_tables where schemaname = 'public';

  select count(*) into v_funciones
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace
    and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');

  select count(*) into v_politicas
  from pg_policies where schemaname = 'public';

  -- La consulta que el runbook exige que devuelva cero filas.
  select string_agg(tablename, ', ' order by tablename) into v_sin_rls
  from pg_tables where schemaname = 'public' and not rowsecurity;

  -- RLS activo sin ninguna política deja la tabla inaccesible: casi siempre es
  -- un olvido, no una decisión.
  select string_agg(t.tablename, ', ' order by t.tablename) into v_sin_politica
  from pg_tables t
  where t.schemaname = 'public' and t.rowsecurity
    and not exists (
      select 1 from pg_policies p
      where p.schemaname = 'public' and p.tablename = t.tablename
    );

  select string_agg(e.nombre, ', ' order by e.nombre) into v_faltantes
  from (values
    ('cancel_reservation'), ('confirm_match_result'), ('confirm_reservation'),
    ('create_open_match'), ('create_reservation'), ('find_partners'),
    ('get_cancha_availability'), ('get_club_stats'),
    ('get_pending_partner_invitations'), ('handle_new_user'),
    ('is_club_admin'), ('is_club_admin_folder'), ('is_superadmin'),
    ('join_open_match'), ('join_tournament'), ('local_now'), ('local_today'),
    ('mark_reservation_paid'), ('protect_profile_fields'),
    ('purge_expired_data'), ('record_legal_acceptance'),
    ('respond_partner_invitation'), ('send_partner_invitation'),
    ('submit_match_result'), ('update_elo_on_confirmation')
  ) as e(nombre)
  where not exists (
    select 1 from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname = e.nombre
  );

  -- El servidor corre en UTC; el calendario tiene que razonar en hora de Acapulco.
  -- Sólo se evalúa si la función existe: si falta, ya lo reporta v_faltantes, y
  -- llamarla aquí abortaría el bloque antes de dar el diagnóstico completo.
  if exists (
    select 1 from pg_proc
    where pronamespace = 'public'::regnamespace and proname = 'local_today'
  ) then
    execute 'select public.local_today() = (now() at time zone ''America/Mexico_City'')::date'
      into v_tz_ok;
  else
    v_tz_ok := null;
  end if;

  if v_tablas <> 17 then
    v_fallos := v_fallos || format('  - se esperaban 17 tablas y hay %s%s', v_tablas, chr(10));
  end if;
  if v_funciones < 25 then
    v_fallos := v_fallos || format('  - se esperaban 25 funciones propias y hay %s%s', v_funciones, chr(10));
  end if;
  if v_sin_rls is not null then
    v_fallos := v_fallos || format('  - tablas SIN row level security: %s%s', v_sin_rls, chr(10));
  end if;
  if v_sin_politica is not null then
    v_fallos := v_fallos || format('  - con RLS pero sin ninguna politica: %s%s', v_sin_politica, chr(10));
  end if;
  if v_faltantes is not null then
    v_fallos := v_fallos || format('  - funciones ausentes: %s%s', v_faltantes, chr(10));
  end if;
  if v_politicas < 20 then
    v_fallos := v_fallos || format('  - solo hay %s politicas RLS, se esperaban mas de 20%s', v_politicas, chr(10));
  end if;
  if v_tz_ok is false then
    v_fallos := v_fallos || format('  - local_today() no devuelve la fecha de America/Mexico_City%s', chr(10));
  end if;

  if v_fallos <> '' then
    raise exception E'MIGRACION INCOMPLETA. No continues con el despliegue:\n%', v_fallos;
  end if;

  raise notice 'MIGRACION OK';
end;
$$;

-- Resumen visible (es lo que muestra el SQL Editor al terminar).
select
  'MIGRACION OK'                                                                as veredicto,
  (select count(*) from pg_tables  where schemaname = 'public')                 as tablas,
  (select count(*) from pg_tables  where schemaname = 'public' and not rowsecurity) as tablas_sin_rls,
  (select count(*) from pg_proc p
     where p.pronamespace = 'public'::regnamespace
       and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')) as funciones_propias,
  (select count(*) from pg_policies where schemaname = 'public')                as politicas_rls,
  (select count(*) from pg_views    where schemaname = 'public')                as vistas,
  public.local_today()                                                          as fecha_acapulco;
