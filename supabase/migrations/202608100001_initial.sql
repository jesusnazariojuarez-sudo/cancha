-- CANCHA - esquema inicial seguro para Supabase/PostgreSQL
-- Diseñado para un proyecto nuevo. Ejecutar mediante migraciones, no manualmente en producción.

begin;

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";
create extension if not exists "btree_gist";

create type public.user_role as enum ('player', 'club_admin', 'superadmin');
create type public.play_mode as enum ('Competitivo', 'Recreativo', 'Ambos');
create type public.match_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
create type public.reservation_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
create type public.tournament_format as enum ('Eliminacion', 'RoundRobin', 'Americano');
create type public.tournament_status as enum ('open', 'in_progress', 'completed', 'cancelled');
create type public.open_match_status as enum ('open', 'full', 'cancelled', 'completed');
create type public.report_status as enum ('open', 'reviewing', 'resolved', 'dismissed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null check (email = lower(email)),
  nombre text not null check (char_length(nombre) between 2 and 80),
  telefono text check (telefono is null or char_length(telefono) between 7 and 24),
  account_holder_type text not null default 'self' check (account_holder_type in ('self', 'guardian')),
  guardian_name text check (guardian_name is null or char_length(guardian_name) between 2 and 80),
  avatar_url text,
  nivel numeric(3,1) not null default 3.0 check (nivel between 1.0 and 7.0),
  modo public.play_mode not null default 'Ambos',
  zona text not null default 'Zona Diamante' check (char_length(zona) between 2 and 80),
  elo integer not null default 1000 check (elo between 800 and 4000),
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  role public.user_role not null default 'player',
  activo boolean not null default true,
  discoverable boolean not null default true,
  public_profile boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (account_holder_type = 'self' and guardian_name is null)
    or (account_holder_type = 'guardian' and guardian_name is not null)
  )
);

create table public.clubs (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 120),
  descripcion text check (descripcion is null or char_length(descripcion) <= 2000),
  zona text not null check (char_length(zona) between 2 and 80),
  direccion text,
  telefono text,
  email text,
  whatsapp text,
  logo_url text,
  cover_url text,
  fotos text[] not null default '{}',
  rating numeric(2,1) not null default 5.0 check (rating between 0 and 5),
  total_ratings integer not null default 0 check (total_ratings >= 0),
  precio_base integer not null default 250 check (precio_base > 0),
  amenidades text[] not null default '{}',
  horario_abre time not null default '07:00',
  horario_cierra time not null default '22:00',
  activo boolean not null default true,
  verificado boolean not null default false,
  admin_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (horario_abre < horario_cierra)
);

create table public.canchas (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  nombre text not null default 'Cancha 1' check (char_length(nombre) between 2 and 80),
  superficie text not null default 'Cristal',
  techada boolean not null default false,
  iluminacion boolean not null default true,
  precio_hora integer not null check (precio_hora > 0),
  precio_offpeak integer check (precio_offpeak is null or precio_offpeak > 0),
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  cancha_id uuid not null references public.canchas(id),
  club_id uuid not null references public.clubs(id),
  player_id uuid not null references public.profiles(id) on delete cascade,
  partner_id uuid references public.profiles(id) on delete set null,
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  duracion_hrs numeric(3,1) not null,
  precio_total integer not null check (precio_total > 0),
  precio_pp integer check (precio_pp is null or precio_pp > 0),
  status public.reservation_status not null default 'pending',
  pagado boolean not null default false,
  payment_provider text,
  payment_reference text,
  notas text check (notas is null or char_length(notas) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (hora_inicio < hora_fin),
  check (partner_id is null or partner_id <> player_id),
  unique (payment_provider, payment_reference)
);

alter table public.reservations add constraint reservations_no_overlap
  exclude using gist (
    cancha_id with =,
    tsrange(fecha + hora_inicio, fecha + hora_fin, '[)') with &&
  ) where (status in ('pending', 'confirmed'));

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  idempotency_key uuid not null default gen_random_uuid() unique,
  player1_id uuid not null references public.profiles(id) on delete cascade,
  player2_id uuid not null references public.profiles(id) on delete cascade,
  winner_id uuid not null references public.profiles(id) on delete cascade,
  cancha_id uuid references public.canchas(id),
  reservation_id uuid references public.reservations(id),
  fecha date not null default current_date,
  sets jsonb not null,
  status public.match_status not null default 'pending',
  elo_change_p1 integer not null default 0,
  elo_change_p2 integer not null default 0,
  verificado boolean not null default false,
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  check (player1_id <> player2_id),
  check (winner_id in (player1_id, player2_id)),
  check (jsonb_typeof(sets) = 'array')
);

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  club_id uuid references public.clubs(id),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 3 and 120),
  descripcion text check (descripcion is null or char_length(descripcion) <= 2000),
  formato public.tournament_format not null,
  fecha_inicio date not null,
  fecha_fin date,
  nivel_min numeric(3,1) not null default 1.0,
  nivel_max numeric(3,1) not null default 7.0,
  max_players integer not null default 16 check (max_players between 4 and 256),
  inscripcion integer not null default 0 check (inscripcion >= 0),
  premio text,
  bracket jsonb,
  status public.tournament_status not null default 'open',
  created_at timestamptz not null default now(),
  check (nivel_min between 1 and 7 and nivel_max between nivel_min and 7),
  check (fecha_fin is null or fecha_fin >= fecha_inicio)
);

create table public.tournament_players (
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  inscrito_at timestamptz not null default now(),
  pagado boolean not null default false,
  primary key (tournament_id, player_id)
);

create table public.open_matches (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references public.profiles(id) on delete cascade,
  reservation_id uuid references public.reservations(id),
  club_id uuid not null references public.clubs(id),
  fecha date not null,
  hora time not null,
  nivel_min numeric(3,1) not null default 1.0,
  nivel_max numeric(3,1) not null default 7.0,
  modo public.play_mode not null default 'Ambos',
  spots_total integer not null default 3 check (spots_total between 1 and 3),
  spots_libres integer not null default 3 check (spots_libres between 0 and 3),
  costo_pp integer not null check (costo_pp >= 0),
  status public.open_match_status not null default 'open',
  created_at timestamptz not null default now(),
  check (nivel_min between 1 and 7 and nivel_max between nivel_min and 7),
  check (spots_libres <= spots_total)
);

create table public.open_match_players (
  open_match_id uuid not null references public.open_matches(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  pagado boolean not null default false,
  primary key (open_match_id, player_id)
);

create table public.player_badges (
  player_id uuid not null references public.profiles(id) on delete cascade,
  badge_key text not null check (badge_key ~ '^[a-z0-9_]{2,40}$'),
  earned_at timestamptz not null default now(),
  primary key (player_id, badge_key)
);

create table public.club_ratings (
  club_id uuid not null references public.clubs(id) on delete cascade,
  player_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comentario text check (comentario is null or char_length(comentario) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (club_id, player_id)
);

create table public.legal_acceptances (
  user_id uuid not null references public.profiles(id) on delete cascade,
  document_type text not null check (document_type in ('terms', 'privacy', 'community', 'guardian')),
  document_version text not null check (document_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  accepted_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key (user_id, document_type, document_version)
);

create table public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  requested_by uuid references public.profiles(id) on delete set null,
  status text not null default 'requested' check (status in ('requested', 'processing', 'completed', 'rejected')),
  requested_at timestamptz not null default now(),
  completed_at timestamptz,
  notes text check (notes is null or char_length(notes) <= 1000)
);

create table public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create table public.partner_invitations (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  message text check (message is null or char_length(message) <= 280),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  check (sender_id <> recipient_id)
);

create unique index partner_invitations_pending_idx on public.partner_invitations(sender_id, recipient_id)
where status = 'pending';

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_user_id uuid references public.profiles(id) on delete set null,
  entity_type text not null check (entity_type in ('profile', 'match', 'tournament', 'open_match', 'club_rating')),
  entity_id uuid,
  reason text not null check (reason in ('harassment', 'spam', 'fraud', 'unsafe', 'impersonation', 'other')),
  details text check (details is null or char_length(details) <= 2000),
  status public.report_status not null default 'open',
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.is_superadmin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'superadmin' and activo);
$$;

create or replace function public.is_club_admin(p_club_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_superadmin() or exists (
    select 1 from public.clubs where id = p_club_id and admin_id = auth.uid() and activo
  );
$$;

create or replace function public.is_club_admin_folder(p_folder text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.clubs c
    where c.id::text = p_folder and public.is_club_admin(c.id)
  );
$$;

-- Cancha opera en Acapulco (America/Mexico_City). El servidor corre en UTC, por lo
-- que toda validación de calendario debe usar la fecha local de la sede.
create or replace function public.local_today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/Mexico_City')::date;
$$;

create or replace function public.local_now()
returns timestamp language sql stable set search_path = '' as $$
  select now() at time zone 'America/Mexico_City';
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_nombre text;
  v_nivel numeric := 3.0;
  v_modo public.play_mode := 'Ambos';
  v_zona text := 'Zona Diamante';
  v_account_holder_type text := 'self';
  v_guardian_name text;
begin
  v_nombre := left(coalesce(nullif(trim(new.raw_user_meta_data->>'nombre'), ''), split_part(new.email, '@', 1)), 80);
  begin
    v_nivel := greatest(1.0, least(7.0, (new.raw_user_meta_data->>'nivel')::numeric));
  exception when others then v_nivel := 3.0;
  end;
  if new.raw_user_meta_data->>'modo' in ('Competitivo', 'Recreativo', 'Ambos') then
    v_modo := (new.raw_user_meta_data->>'modo')::public.play_mode;
  end if;
  if nullif(trim(new.raw_user_meta_data->>'zona'), '') is not null then
    v_zona := left(trim(new.raw_user_meta_data->>'zona'), 80);
  end if;
  if new.raw_user_meta_data->>'account_holder_type' = 'guardian' then
    v_account_holder_type := 'guardian';
    v_guardian_name := left(coalesce(nullif(trim(new.raw_user_meta_data->>'guardian_name'), ''), ''), 80);
    if char_length(v_guardian_name) < 2 then
      raise exception 'Se requiere el nombre de la madre, padre o tutor' using errcode = '22023';
    end if;
  end if;

  insert into public.profiles (id, email, nombre, nivel, modo, zona, account_holder_type, guardian_name, discoverable)
  values (new.id, lower(new.email), v_nombre, v_nivel, v_modo, v_zona, v_account_holder_type, v_guardian_name, v_account_holder_type = 'self');
  if coalesce(new.raw_user_meta_data->>'terms_accepted_version', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    insert into public.legal_acceptances(user_id, document_type, document_version)
    values (new.id, 'terms', new.raw_user_meta_data->>'terms_accepted_version');
  end if;
  if coalesce(new.raw_user_meta_data->>'privacy_accepted_version', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    insert into public.legal_acceptances(user_id, document_type, document_version)
    values (new.id, 'privacy', new.raw_user_meta_data->>'privacy_accepted_version');
  end if;
  if coalesce(new.raw_user_meta_data->>'community_rules_accepted_version', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    insert into public.legal_acceptances(user_id, document_type, document_version)
    values (new.id, 'community', new.raw_user_meta_data->>'community_rules_accepted_version');
  end if;
  if v_account_holder_type = 'guardian'
     and coalesce(new.raw_user_meta_data->>'guardian_consent_version', '') ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    insert into public.legal_acceptances(user_id, document_type, document_version)
    values (new.id, 'guardian', new.raw_user_meta_data->>'guardian_consent_version');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.protect_profile_fields()
returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('postgres', 'supabase_admin') or auth.role() = 'service_role' or public.is_superadmin() then
    return new;
  end if;
  if (new.id, new.email, new.account_holder_type, new.guardian_name, new.elo, new.wins, new.losses, new.role, new.activo, new.created_at)
     is distinct from
     (old.id, old.email, old.account_holder_type, old.guardian_name, old.elo, old.wins, old.losses, old.role, old.activo, old.created_at) then
    raise exception 'No puedes modificar campos protegidos del perfil' using errcode = '42501';
  end if;
  if new.account_holder_type = 'guardian' and (new.discoverable or new.public_profile) then
    raise exception 'Las cuentas de menores administradas por tutor no pueden publicarse' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger protect_profile_fields before update on public.profiles
for each row execute function public.protect_profile_fields();

create or replace function public.create_reservation(
  p_cancha_id uuid, p_fecha date, p_hora_inicio time, p_hora_fin time, p_partner_id uuid default null
) returns public.reservations language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_cancha public.canchas;
  v_club public.clubs;
  v_hours numeric;
  v_rate integer;
  v_result public.reservations;
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode = '28000'; end if;
  if p_fecha < public.local_today() or p_fecha > public.local_today() + 180 then raise exception 'Fecha fuera de rango' using errcode = '22007'; end if;
  if p_hora_inicio >= p_hora_fin then raise exception 'Horario inválido' using errcode = '22007'; end if;
  v_hours := extract(epoch from (p_hora_fin - p_hora_inicio)) / 3600;
  if v_hours < 1 or v_hours > 3 then raise exception 'La reserva debe durar entre 1 y 3 horas' using errcode = '22023'; end if;
  if p_partner_id = v_user then raise exception 'El partner debe ser otra persona' using errcode = '22023'; end if;

  select * into v_cancha from public.canchas where id = p_cancha_id and activa for share;
  if not found then raise exception 'Cancha no disponible' using errcode = 'P0002'; end if;
  select * into v_club from public.clubs where id = v_cancha.club_id and activo and verificado for share;
  if not found then raise exception 'Club no disponible' using errcode = 'P0002'; end if;
  if p_hora_inicio < v_club.horario_abre or p_hora_fin > v_club.horario_cierra then
    raise exception 'Horario fuera de operación' using errcode = '22007';
  end if;

  v_rate := case when extract(isodow from p_fecha) between 1 and 4 and p_hora_inicio < time '14:00'
    then coalesce(v_cancha.precio_offpeak, v_cancha.precio_hora) else v_cancha.precio_hora end;

  insert into public.reservations (
    cancha_id, club_id, player_id, partner_id, fecha, hora_inicio, hora_fin,
    duracion_hrs, precio_total, precio_pp, status, pagado
  ) values (
    v_cancha.id, v_cancha.club_id, v_user, p_partner_id, p_fecha, p_hora_inicio, p_hora_fin,
    v_hours, round(v_rate * v_hours), round(v_rate * v_hours / case when p_partner_id is null then 1 else 2 end),
    'pending', false
  ) returning * into v_result;

  insert into public.audit_events(actor_id, action, entity_type, entity_id)
  values (v_user, 'reservation.created', 'reservation', v_result.id);
  return v_result;
exception when exclusion_violation then
  raise exception 'Ese horario acaba de ser reservado' using errcode = '23P01';
end;
$$;

-- Disponibilidad pública de una cancha. RLS impide que un jugador lea las reservas
-- de otras personas, por lo que el calendario necesita esta vista mínima: sólo
-- devuelve rangos ocupados, nunca la identidad de quien reservó.
create or replace function public.get_cancha_availability(p_cancha_id uuid, p_fecha date)
returns table(hora_inicio time, hora_fin time)
language sql stable security definer set search_path = '' as $$
  select r.hora_inicio, r.hora_fin
  from public.reservations r
  join public.canchas c on c.id = r.cancha_id and c.activa
  join public.clubs cl on cl.id = c.club_id and cl.activo and cl.verificado
  where auth.uid() is not null
    and r.cancha_id = p_cancha_id
    and r.fecha = p_fecha
    and r.status in ('pending', 'confirmed')
    and p_fecha between public.local_today() and public.local_today() + 180
  order by r.hora_inicio;
$$;

create or replace function public.cancel_reservation(p_reservation_id uuid)
returns public.reservations language plpgsql security definer set search_path = '' as $$
declare v_row public.reservations; v_user uuid := auth.uid();
begin
  select * into v_row from public.reservations where id = p_reservation_id for update;
  if not found then raise exception 'Reserva no encontrada' using errcode = 'P0002'; end if;
  if v_user <> v_row.player_id and not public.is_club_admin(v_row.club_id) then raise exception 'No autorizado' using errcode = '42501'; end if;
  if v_user = v_row.player_id and (v_row.fecha + v_row.hora_inicio) < public.local_now() + interval '24 hours' then
    raise exception 'La cancelación en app requiere 24 horas de anticipación' using errcode = '22023';
  end if;
  update public.reservations set status = 'cancelled', updated_at = now() where id = v_row.id returning * into v_row;
  insert into public.audit_events(actor_id, action, entity_type, entity_id) values (v_user, 'reservation.cancelled', 'reservation', v_row.id);
  return v_row;
end;
$$;

create or replace function public.confirm_reservation(p_reservation_id uuid)
returns public.reservations language plpgsql security definer set search_path = '' as $$
declare v_row public.reservations; v_user uuid := auth.uid();
begin
  select * into v_row from public.reservations where id = p_reservation_id for update;
  if not found then raise exception 'Reserva no encontrada' using errcode = 'P0002'; end if;
  if not public.is_club_admin(v_row.club_id) then raise exception 'No autorizado' using errcode = '42501'; end if;
  if v_row.status <> 'pending' then raise exception 'La reserva ya fue procesada' using errcode = '22023'; end if;
  update public.reservations set status = 'confirmed', updated_at = now()
  where id = v_row.id returning * into v_row;
  insert into public.audit_events(actor_id, action, entity_type, entity_id)
  values (v_user, 'reservation.confirmed_by_club', 'reservation', v_row.id);
  return v_row;
end;
$$;

create or replace function public.mark_reservation_paid(p_reservation_id uuid, p_provider text, p_reference text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.reservations set pagado = true, status = 'confirmed', payment_provider = left(p_provider, 40),
    payment_reference = left(p_reference, 200), updated_at = now()
  where id = p_reservation_id and status = 'pending';
  if not found then raise exception 'Reserva no válida para pago' using errcode = 'P0002'; end if;
  insert into public.audit_events(action, entity_type, entity_id) values ('reservation.paid', 'reservation', p_reservation_id);
end;
$$;

create or replace function public.submit_match_result(
  p_player2_id uuid, p_winner_id uuid, p_sets jsonb, p_fecha date default current_date,
  p_reservation_id uuid default null,
  p_idempotency_key uuid default gen_random_uuid()
) returns public.matches language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_result public.matches; v_p1_sets int; v_p2_sets int;
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode = '28000'; end if;
  if p_player2_id = v_user or p_winner_id not in (v_user, p_player2_id) then raise exception 'Participantes inválidos' using errcode = '22023'; end if;
  if p_fecha > public.local_today() or p_fecha < public.local_today() - 30 then raise exception 'Fecha inválida' using errcode = '22007'; end if;
  if jsonb_typeof(p_sets) <> 'array' or jsonb_array_length(p_sets) not between 2 and 3 then raise exception 'Se requieren 2 o 3 sets' using errcode = '22023'; end if;
  if exists (
    select 1 from jsonb_array_elements(p_sets) s
    where coalesce(s->>'p1','') !~ '^[0-7]$' or coalesce(s->>'p2','') !~ '^[0-7]$'
      or not ((((s->>'p1')::int = 6 and (s->>'p2')::int between 0 and 4)
            or ((s->>'p1')::int = 7 and (s->>'p2')::int in (5,6)))
         or (((s->>'p2')::int = 6 and (s->>'p1')::int between 0 and 4)
            or ((s->>'p2')::int = 7 and (s->>'p1')::int in (5,6))))
  ) then raise exception 'Marcador de pádel inválido' using errcode = '22023'; end if;

  select count(*) filter (where (s->>'p1')::int > (s->>'p2')::int),
         count(*) filter (where (s->>'p2')::int > (s->>'p1')::int)
    into v_p1_sets, v_p2_sets from jsonb_array_elements(p_sets) s;
  if greatest(v_p1_sets, v_p2_sets) <> 2 or (p_winner_id = v_user) <> (v_p1_sets = 2) then
    raise exception 'Ganador y marcador no coinciden' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_player2_id and activo and role = 'player') then
    raise exception 'Rival no disponible' using errcode = 'P0002';
  end if;
  if p_reservation_id is not null and not exists (
    select 1 from public.reservations r
    where r.id = p_reservation_id and r.player_id = v_user and r.partner_id = p_player2_id
      and r.status in ('confirmed','completed') and r.fecha = p_fecha
  ) then raise exception 'Reserva no válida para este partido' using errcode = '42501'; end if;

  insert into public.matches(idempotency_key, player1_id, player2_id, winner_id, reservation_id, fecha, sets)
  values (p_idempotency_key, v_user, p_player2_id, p_winner_id, p_reservation_id, p_fecha, p_sets)
  on conflict (idempotency_key) do update set idempotency_key = excluded.idempotency_key
  returning * into v_result;
  insert into public.audit_events(actor_id, action, entity_type, entity_id) values (v_user, 'match.submitted', 'match', v_result.id);
  return v_result;
end;
$$;

create or replace function public.update_elo_on_confirmation()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_p1 int; v_p2 int; v_expected numeric; v_delta int;
begin
  if not (old.status = 'pending' and new.status = 'confirmed') then return new; end if;
  perform id from public.profiles where id in (new.player1_id, new.player2_id) order by id for update;
  select elo into v_p1 from public.profiles where id = new.player1_id;
  select elo into v_p2 from public.profiles where id = new.player2_id;
  v_expected := 1.0 / (1.0 + power(10.0, (v_p2 - v_p1)::numeric / 400.0));
  v_delta := round(32 * ((case when new.winner_id = new.player1_id then 1 else 0 end) - v_expected));
  new.elo_change_p1 := v_delta;
  new.elo_change_p2 := -v_delta;
  new.verificado := true;
  new.verified_at := now();
  update public.profiles set elo = least(4000, greatest(800, elo + v_delta)),
    wins = wins + case when new.winner_id = new.player1_id then 1 else 0 end,
    losses = losses + case when new.winner_id <> new.player1_id then 1 else 0 end,
    updated_at = now() where id = new.player1_id;
  update public.profiles set elo = least(4000, greatest(800, elo - v_delta)),
    wins = wins + case when new.winner_id = new.player2_id then 1 else 0 end,
    losses = losses + case when new.winner_id <> new.player2_id then 1 else 0 end,
    updated_at = now() where id = new.player2_id;
  return new;
end;
$$;

create trigger update_elo_on_confirmation before update of status on public.matches
for each row execute function public.update_elo_on_confirmation();

create or replace function public.confirm_match_result(p_match_id uuid, p_accept boolean)
returns public.matches language plpgsql security definer set search_path = '' as $$
declare v_row public.matches; v_user uuid := auth.uid();
begin
  select * into v_row from public.matches where id = p_match_id for update;
  if not found then raise exception 'Partido no encontrado' using errcode = 'P0002'; end if;
  if v_user <> v_row.player2_id then raise exception 'Sólo el rival puede confirmar' using errcode = '42501'; end if;
  if v_row.status <> 'pending' then return v_row; end if;
  update public.matches set status = (case when p_accept then 'confirmed' else 'cancelled' end)::public.match_status
    where id = p_match_id returning * into v_row;
  insert into public.audit_events(actor_id, action, entity_type, entity_id)
  values (v_user, case when p_accept then 'match.confirmed' else 'match.disputed' end, 'match', p_match_id);
  return v_row;
end;
$$;

create or replace function public.join_tournament(p_tournament_id uuid)
returns public.tournament_players language plpgsql security definer set search_path = '' as $$
declare v_t public.tournaments; v_result public.tournament_players; v_count int; v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode = '28000'; end if;
  select * into v_t from public.tournaments where id = p_tournament_id for update;
  if not found or v_t.status <> 'open' or v_t.fecha_inicio < public.local_today() then raise exception 'Torneo no disponible' using errcode = 'P0002'; end if;
  select count(*) into v_count from public.tournament_players where tournament_id = v_t.id;
  if v_count >= v_t.max_players then raise exception 'Torneo lleno' using errcode = '22023'; end if;
  insert into public.tournament_players(tournament_id, player_id) values (v_t.id, v_user)
  on conflict do nothing returning * into v_result;
  if v_result.tournament_id is null then select * into v_result from public.tournament_players where tournament_id = v_t.id and player_id = v_user; end if;
  return v_result;
end;
$$;

create or replace function public.join_open_match(p_open_match_id uuid)
returns public.open_match_players language plpgsql security definer set search_path = '' as $$
declare v_match public.open_matches; v_result public.open_match_players; v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode = '28000'; end if;
  if exists (select 1 from public.profiles where id = v_user and account_holder_type = 'guardian') then
    raise exception 'Open Match no está disponible para cuentas de menores' using errcode = '42501';
  end if;
  select * into v_match from public.open_matches where id = p_open_match_id for update;
  if not found or v_match.status <> 'open' or v_match.spots_libres <= 0 or v_match.fecha < public.local_today() then
    raise exception 'Open Match no disponible' using errcode = 'P0002';
  end if;
  if v_match.organizer_id = v_user then raise exception 'Ya eres el organizador' using errcode = '22023'; end if;
  if exists (select 1 from public.user_blocks where (blocker_id = v_user and blocked_id = v_match.organizer_id)
    or (blocker_id = v_match.organizer_id and blocked_id = v_user)) then raise exception 'Open Match no disponible' using errcode = '42501'; end if;
  insert into public.open_match_players(open_match_id, player_id) values (v_match.id, v_user)
  on conflict do nothing returning * into v_result;
  if v_result.open_match_id is null then select * into v_result from public.open_match_players where open_match_id = v_match.id and player_id = v_user; return v_result; end if;
  update public.open_matches set spots_libres = spots_libres - 1,
    status = (case when spots_libres - 1 = 0 then 'full' else 'open' end)::public.open_match_status
  where id = v_match.id;
  return v_result;
end;
$$;

create or replace function public.create_open_match(
  p_club_id uuid, p_fecha date, p_hora time, p_nivel_min numeric, p_nivel_max numeric,
  p_modo public.play_mode, p_spots_total integer, p_costo_pp integer, p_reservation_id uuid default null
) returns public.open_matches language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_result public.open_matches;
begin
  if v_user is null then raise exception 'Autenticación requerida' using errcode = '28000'; end if;
  if exists (select 1 from public.profiles where id = v_user and account_holder_type = 'guardian') then
    raise exception 'Open Match no está disponible para cuentas de menores' using errcode = '42501';
  end if;
  if p_fecha < public.local_today() or p_fecha > public.local_today() + 90 then raise exception 'Fecha inválida' using errcode = '22007'; end if;
  if p_nivel_min < 1 or p_nivel_max > 7 or p_nivel_min > p_nivel_max then raise exception 'Nivel inválido' using errcode = '22023'; end if;
  if p_spots_total not between 1 and 3 or p_costo_pp < 0 then raise exception 'Datos inválidos' using errcode = '22023'; end if;
  if not exists (select 1 from public.clubs where id = p_club_id and activo and verificado) then raise exception 'Club no disponible' using errcode = 'P0002'; end if;
  if p_reservation_id is not null and not exists (
    select 1 from public.reservations where id = p_reservation_id and player_id = v_user and club_id = p_club_id and status in ('pending','confirmed')
  ) then raise exception 'Reserva no válida' using errcode = '42501'; end if;
  insert into public.open_matches(organizer_id, reservation_id, club_id, fecha, hora, nivel_min, nivel_max, modo, spots_total, spots_libres, costo_pp)
  values (v_user, p_reservation_id, p_club_id, p_fecha, p_hora, p_nivel_min, p_nivel_max, p_modo, p_spots_total, p_spots_total, p_costo_pp)
  returning * into v_result;
  insert into public.audit_events(actor_id, action, entity_type, entity_id) values (v_user, 'open_match.created', 'open_match', v_result.id);
  return v_result;
end;
$$;

create or replace function public.find_partners(p_nivel numeric, p_modo public.play_mode default 'Ambos', p_zona text default null)
returns table(id uuid, nombre text, avatar_url text, nivel numeric, modo public.play_mode, zona text, elo integer, wins integer, losses integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nombre, p.avatar_url, p.nivel, p.modo, p.zona, p.elo, p.wins, p.losses
  from public.profiles p
  where p.activo and p.discoverable and p.role = 'player' and p.id <> auth.uid()
    and exists (select 1 from public.profiles me where me.id = auth.uid() and me.account_holder_type = 'self')
    and p.nivel between greatest(1.0, p_nivel - 1.0) and least(7.0, p_nivel + 1.0)
    and (p_zona is null or p.zona = p_zona)
    and (p_modo = 'Ambos' or p.modo in (p_modo, 'Ambos'))
    and not exists (select 1 from public.user_blocks b where (b.blocker_id = auth.uid() and b.blocked_id = p.id) or (b.blocker_id = p.id and b.blocked_id = auth.uid()))
  order by abs(p.nivel - p_nivel), p.elo desc
  limit 20;
$$;

create or replace function public.send_partner_invitation(p_recipient_id uuid, p_message text default null)
returns public.partner_invitations language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_result public.partner_invitations;
begin
  if v_user is null or p_recipient_id = v_user then raise exception 'Destinatario inválido' using errcode = '22023'; end if;
  if not exists (select 1 from public.profiles where id = v_user and account_holder_type = 'self') then
    raise exception 'Invitaciones no disponibles para cuentas de menores' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = p_recipient_id and activo and discoverable) then raise exception 'Jugador no disponible' using errcode = 'P0002'; end if;
  if exists (select 1 from public.user_blocks where (blocker_id = v_user and blocked_id = p_recipient_id) or (blocker_id = p_recipient_id and blocked_id = v_user)) then
    raise exception 'Jugador no disponible' using errcode = '42501';
  end if;
  insert into public.partner_invitations(sender_id, recipient_id, message)
  values (v_user, p_recipient_id, nullif(left(trim(p_message), 280), '')) returning * into v_result;
  insert into public.audit_events(actor_id, action, entity_type, entity_id) values (v_user, 'partner_invitation.sent', 'partner_invitation', v_result.id);
  return v_result;
exception when unique_violation then raise exception 'Ya existe una invitación pendiente' using errcode = '23505';
end;
$$;

create or replace function public.respond_partner_invitation(p_invitation_id uuid, p_accept boolean)
returns public.partner_invitations language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_result public.partner_invitations;
begin
  update public.partner_invitations set status = case when p_accept then 'accepted' else 'declined' end, responded_at = now()
  where id = p_invitation_id and recipient_id = v_user and status = 'pending' returning * into v_result;
  if v_result.id is null then raise exception 'Invitación no disponible' using errcode = 'P0002'; end if;
  insert into public.audit_events(actor_id, action, entity_type, entity_id) values (v_user, 'partner_invitation.responded', 'partner_invitation', v_result.id);
  return v_result;
end;
$$;

create or replace function public.get_pending_partner_invitations()
returns table(id uuid, sender_id uuid, sender_name text, sender_level numeric, message text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select i.id, i.sender_id, p.nombre, p.nivel, i.message, i.created_at
  from public.partner_invitations i
  join public.profiles p on p.id = i.sender_id
  where i.recipient_id = auth.uid() and i.status = 'pending'
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = i.sender_id)
        or (b.blocker_id = i.sender_id and b.blocked_id = auth.uid())
    )
  order by i.created_at desc;
$$;

create or replace function public.get_club_stats()
returns table(id uuid, nombre text, zona text, activo boolean, verificado boolean, total_canchas bigint, total_reservas bigint, revenue_total bigint, rating numeric, created_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_superadmin() then raise exception 'No autorizado' using errcode = '42501'; end if;
  return query select c.id, c.nombre, c.zona, c.activo, c.verificado, count(distinct ca.id), count(distinct r.id),
    coalesce(sum(r.precio_total) filter (where r.pagado), 0)::bigint, c.rating, c.created_at
  from public.clubs c left join public.canchas ca on ca.club_id = c.id left join public.reservations r on r.club_id = c.id
  group by c.id;
end;
$$;

create or replace function public.record_legal_acceptance(p_document_type text, p_document_version text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  insert into public.legal_acceptances(user_id, document_type, document_version)
  values (auth.uid(), p_document_type, p_document_version)
  on conflict (user_id, document_type, document_version) do update set accepted_at = now(), revoked_at = null;
end;
$$;

create or replace function public.purge_expired_data()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_invitations integer := 0;
  v_reports integer := 0;
  v_audit integer := 0;
  v_deletions integer := 0;
begin
  if auth.role() <> 'service_role' and current_user not in ('postgres', 'supabase_admin') then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  delete from public.partner_invitations
  where (status = 'pending' and created_at < now() - interval '180 days')
     or (status in ('accepted', 'declined', 'cancelled') and coalesce(responded_at, created_at) < now() - interval '90 days');
  get diagnostics v_invitations = row_count;

  delete from public.content_reports
  where status in ('resolved', 'dismissed')
    and coalesce(resolved_at, created_at) < now() - interval '24 months';
  get diagnostics v_reports = row_count;

  delete from public.audit_events where created_at < now() - interval '12 months';
  get diagnostics v_audit = row_count;

  delete from public.account_deletion_requests
  where status in ('completed', 'rejected')
    and coalesce(completed_at, requested_at) < now() - interval '24 months';
  get diagnostics v_deletions = row_count;

  return jsonb_build_object(
    'invitations', v_invitations,
    'reports', v_reports,
    'audit_events', v_audit,
    'deletion_requests', v_deletions
  );
end;
$$;

alter table public.profiles enable row level security;
alter table public.clubs enable row level security;
alter table public.canchas enable row level security;
alter table public.reservations enable row level security;
alter table public.matches enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_players enable row level security;
alter table public.open_matches enable row level security;
alter table public.open_match_players enable row level security;
alter table public.player_badges enable row level security;
alter table public.club_ratings enable row level security;
alter table public.legal_acceptances enable row level security;
alter table public.account_deletion_requests enable row level security;
alter table public.user_blocks enable row level security;
alter table public.partner_invitations enable row level security;
alter table public.content_reports enable row level security;
alter table public.audit_events enable row level security;

create policy profiles_read on public.profiles for select to authenticated using (
  id = auth.uid() or public.is_superadmin() or exists (
    select 1 from public.reservations r where r.player_id = profiles.id and public.is_club_admin(r.club_id)
  )
);
create policy profiles_update_self on public.profiles for update to authenticated using (id = auth.uid() or public.is_superadmin()) with check (id = auth.uid() or public.is_superadmin());
create policy clubs_read on public.clubs for select using ((activo and verificado) or public.is_club_admin(id));
create policy clubs_insert_admin on public.clubs for insert to authenticated with check (public.is_superadmin());
create policy clubs_update_admin on public.clubs for update to authenticated using (public.is_club_admin(id)) with check (public.is_club_admin(id));
create policy canchas_read on public.canchas for select using (activa and exists (select 1 from public.clubs c where c.id = club_id and ((c.activo and c.verificado) or public.is_club_admin(c.id))));
create policy canchas_manage on public.canchas for all to authenticated using (public.is_club_admin(club_id)) with check (public.is_club_admin(club_id));
create policy reservations_read on public.reservations for select to authenticated using (auth.uid() in (player_id, partner_id) or public.is_club_admin(club_id));
create policy matches_read on public.matches for select to authenticated using (auth.uid() in (player1_id, player2_id) or public.is_superadmin());
create policy tournaments_read on public.tournaments for select using (status <> 'cancelled' or organizer_id = auth.uid() or public.is_superadmin());
create policy tournaments_insert on public.tournaments for insert to authenticated with check (organizer_id = auth.uid() and status = 'open' and bracket is null and (club_id is null or public.is_club_admin(club_id)));
create policy tournaments_update on public.tournaments for update to authenticated using (organizer_id = auth.uid() or public.is_superadmin()) with check (organizer_id = auth.uid() or public.is_superadmin());
create policy tournament_players_read on public.tournament_players for select to authenticated using (true);
create policy open_matches_read on public.open_matches for select to authenticated using (status in ('open','full') or organizer_id = auth.uid() or public.is_superadmin());
create policy open_match_players_read on public.open_match_players for select to authenticated using (true);
create policy badges_read on public.player_badges for select to authenticated using (true);
create policy ratings_read on public.club_ratings for select using (true);
create policy ratings_write on public.club_ratings for insert to authenticated with check (player_id = auth.uid() and exists (select 1 from public.reservations r where r.club_id = club_ratings.club_id and r.player_id = auth.uid() and r.status = 'completed'));
create policy ratings_update on public.club_ratings for update to authenticated using (player_id = auth.uid()) with check (player_id = auth.uid());
create policy legal_read on public.legal_acceptances for select to authenticated using (user_id = auth.uid() or public.is_superadmin());
create policy deletion_read on public.account_deletion_requests for select to authenticated using (requested_by = auth.uid() or public.is_superadmin());
create policy deletion_insert on public.account_deletion_requests for insert to authenticated with check (requested_by = auth.uid() and status = 'requested');
create policy blocks_manage on public.user_blocks for all to authenticated using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());
create policy invitations_read on public.partner_invitations for select to authenticated using (auth.uid() in (sender_id, recipient_id) or public.is_superadmin());
create policy reports_read on public.content_reports for select to authenticated using (reporter_id = auth.uid() or public.is_superadmin());
create policy reports_insert on public.content_reports for insert to authenticated with check (reporter_id = auth.uid() and status = 'open' and reviewed_by is null);
create policy reports_update_admin on public.content_reports for update to authenticated using (public.is_superadmin()) with check (public.is_superadmin());
create policy audit_read_admin on public.audit_events for select to authenticated using (public.is_superadmin());

create view public.ranking_competitivo with (security_barrier = true) as
select p.id, p.nombre, p.avatar_url, p.nivel, p.elo, p.zona, p.wins, p.losses,
  case when p.wins + p.losses > 0 then round(p.wins::numeric / (p.wins + p.losses) * 100) else 0 end as winrate,
  row_number() over (order by p.elo desc, p.created_at) as posicion
from public.profiles p where p.activo and p.public_profile and p.role = 'player';

create index profiles_elo_idx on public.profiles(elo desc);
create index profiles_match_idx on public.profiles(zona, modo, nivel) where activo and discoverable;
create index reservations_player_idx on public.reservations(player_id, fecha desc);
create index reservations_club_idx on public.reservations(club_id, fecha desc);
create index matches_players_idx on public.matches(player1_id, player2_id, fecha desc);
create index tournaments_status_idx on public.tournaments(status, fecha_inicio);
create index open_matches_status_idx on public.open_matches(status, fecha, hora);
create index reports_status_idx on public.content_reports(status, created_at);
create index audit_created_idx on public.audit_events(created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('club-photos', 'club-photos', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy storage_public_images on storage.objects for select using (bucket_id in ('avatars','club-photos'));
create policy storage_avatar_insert on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy storage_avatar_update on storage.objects for update to authenticated using (bucket_id = 'avatars' and owner_id = auth.uid()::text) with check (bucket_id = 'avatars' and owner_id = auth.uid()::text);
create policy storage_avatar_delete on storage.objects for delete to authenticated using (bucket_id = 'avatars' and owner_id = auth.uid()::text);
create policy storage_club_insert on storage.objects for insert to authenticated with check (bucket_id = 'club-photos' and public.is_club_admin_folder((storage.foldername(name))[1]));
create policy storage_club_update on storage.objects for update to authenticated using (bucket_id = 'club-photos' and public.is_club_admin_folder((storage.foldername(name))[1])) with check (bucket_id = 'club-photos' and public.is_club_admin_folder((storage.foldername(name))[1]));
create policy storage_club_delete on storage.objects for delete to authenticated using (bucket_id = 'club-photos' and public.is_club_admin_folder((storage.foldername(name))[1]));

revoke all on all tables in schema public from anon, authenticated;
grant select on public.clubs, public.canchas, public.tournaments, public.club_ratings to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.reservations, public.matches, public.tournament_players, public.open_matches, public.open_match_players,
  public.player_badges, public.legal_acceptances, public.account_deletion_requests, public.user_blocks, public.partner_invitations, public.content_reports,
  public.audit_events to authenticated;
grant insert, update, delete on public.clubs, public.canchas, public.tournaments, public.club_ratings, public.user_blocks to authenticated;
grant insert on public.content_reports, public.account_deletion_requests to authenticated;
grant update on public.content_reports to authenticated;
grant select on public.ranking_competitivo to anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_superadmin(), public.is_club_admin(uuid), public.is_club_admin_folder(text) to authenticated;
grant execute on function public.create_reservation(uuid,date,time,time,uuid), public.cancel_reservation(uuid), public.confirm_reservation(uuid),
  public.submit_match_result(uuid,uuid,jsonb,date,uuid,uuid), public.confirm_match_result(uuid,boolean),
  public.join_tournament(uuid), public.join_open_match(uuid), public.create_open_match(uuid,date,time,numeric,numeric,public.play_mode,integer,integer,uuid),
  public.find_partners(numeric,public.play_mode,text), public.send_partner_invitation(uuid,text), public.respond_partner_invitation(uuid,boolean),
  public.get_pending_partner_invitations(), public.get_club_stats(), public.record_legal_acceptance(text,text),
  public.get_cancha_availability(uuid,date), public.local_today(), public.local_now() to authenticated;
grant execute on function public.mark_reservation_paid(uuid,text,text) to service_role;
grant execute on function public.purge_expired_data() to service_role;

commit;
