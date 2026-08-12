# Arquitectura

## Componentes

- `src/`: cliente React. Sólo contiene la clave pública de Supabase.
- `supabase/migrations/`: esquema, constraints, RLS, RPCs y storage.
- `supabase/functions/`: operaciones que requieren clave de servicio; hoy, eliminación de cuenta.
- `ios/` y `android/`: shells Capacitor que empaquetan exactamente el mismo `dist/`.
- `public/` y `src/sw.js`: manifest, assets y service worker de la PWA.

## Límites de confianza

El navegador y el WebView nativo se consideran no confiables. La interfaz puede validar para ayudar a la persona usuaria, pero la autorización, precio, cupo, solapamiento, ganador, ELO y estado de pago se validan en PostgreSQL. La service role sólo existe en Edge Functions y pipelines autorizados.

## Flujos críticos

### Reserva

1. El cliente consulta clubes/canchas visibles y pide la ocupación con `get_cancha_availability`.
   La tabla `reservations` **no** se puede leer directamente para esto: RLS sólo deja ver las
   reservas propias, así que el calendario mostraría todos los horarios libres. El RPC es
   `security definer` y devuelve exclusivamente `hora_inicio`/`hora_fin`, nunca quién reservó.
2. `create_reservation` bloquea inventario, calcula precio y aplica el constraint anti-solapamiento.
3. La reserva nace `pending`, `pagado=false`.
4. Un admin del club puede confirmar/cancelar. Sólo una integración servidor-a-servidor puede marcar pago.

### Resultado y ELO

1. El jugador 1 envía sets válidos mediante `submit_match_result`.
2. El partido queda `pending` sin tocar ELO.
3. Sólo el jugador 2 puede aceptar o rechazar.
4. El trigger calcula ELO una sola vez en la transición `pending → confirmed`.

### Eliminación

1. La app invoca `delete-account` con el JWT vigente.
2. La función revalida identidad, crea un registro mínimo y usa Admin Auth.
3. FKs eliminan o desasocian datos según la política explícita.
4. La sesión deja de ser válida y el registro de solicitud queda sin PII directa.

## Calendario y zona horaria

Acancha opera en Acapulco (`America/Mexico_City`, UTC-6 sin horario de verano) mientras que
Supabase corre en UTC. Comparar contra `current_date` adelanta el día a partir de las 18:00
locales: una reserva legítima "para hoy" sería rechazada por fecha pasada y la actividad del
día desaparecería del dashboard.

Por eso toda validación de calendario en la base usa `public.local_today()` y
`public.local_now()`, y el cliente usa `localISODate()` en lugar de `toISOString()`. Si el
producto se expandiera a otra ciudad, la zona debe pasar a ser un dato del club, no una
constante.

## Identidad visual

`resources/acancha-logo-master.png` es la única fuente de arte. `npm run icons` deriva de ahí
los iconos PWA (incluidos los *maskable*), splash screens, recursos Capacitor, portada Open
Graph y los assets de App Store y Google Play. No hay arte duplicado a mano: si el logotipo
cambia, se reemplaza el maestro y se regenera todo.

## Datos y caché

Workbox precachea únicamente el shell estático. No se cachean endpoints Supabase ni respuestas autenticadas. Los datos privados viven en memoria/almacenamiento de sesión administrado por Supabase Auth y deben limpiarse al cerrar sesión.
