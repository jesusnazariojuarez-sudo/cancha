# Auditoría final — Acancha v2

Fecha: 10 de agosto de 2026 · Rama: `codex/production-readiness`

## Resumen ejecutivo

Acancha v2 es una aplicación web progresiva y nativa (Capacitor) para la comunidad de pádel de
Acapulco: perfiles, clubes, disponibilidad, solicitudes de reserva, partner matching, Open
Matches, torneos, resultados con confirmación bilateral, ranking ELO y paneles de club y de
operación, todo sobre Supabase con PostgreSQL y RLS.

**Veredicto: READY WITH EXTERNAL ACTIONS.**

El repositorio no tiene defectos P0 ni P1 conocidos y toda la batería de validación pasa. Lo
que impide publicar no es código: falta desplegar el backend, conectar el dominio, cargar
credenciales reales y firmar binarios. Son acciones que sólo el dueño puede ejecutar.

## Condición heredada

El proyecto llegó en muy buen estado: arquitectura coherente, RLS en las 17 tablas, escrituras
sensibles encapsuladas en RPCs `security definer`, sin mocks en rutas de producción,
documentación operativa amplia, CI con lint, pruebas, build y validación de esquema, y
proyectos iOS/Android preparados.

Y sin embargo, **las cinco puertas de calidad pasaban en verde mientras tres flujos centrales
estaban rotos en ejecución.** Ése fue el hallazgo importante de esta fase.

La causa no fue descuido, fue método: las pruebas de SQL verificaban que el esquema *se
aplicara* y que ciertos controles *estuvieran escritos*, pero ninguna **ejecutaba** una
reserva, un resultado o un Open Match. Los tres defectos vivían justo en ese hueco.

## Defectos corregidos

| # | Sev. | Defecto | Causa raíz | Corrección |
|---|---|---|---|---|
| 1 | **P0** | `confirm_match_result` fallaba **siempre**. Ningún resultado podía confirmarse, así que el ELO nunca se actualizaba y la mecánica competitiva estaba muerta | `set status = case when p_accept then 'confirmed' else 'cancelled' end`: cuando ambas ramas de un `case` son literales sin tipo, PostgreSQL resuelve el resultado como `text`, y no existe cast implícito de `text` a enum en una asignación. Error en ejecución `42804` | Cast explícito a `public.match_status` |
| 2 | **P0** | `join_open_match` fallaba al ocupar el **último** lugar. Unirse funcionaba salvo justo cuando el partido se llenaba | Mismo patrón con `public.open_match_status` | Cast explícito a `public.open_match_status` |
| 3 | **P1** | El calendario de reservas mostraba **todos los horarios libres**. La persona elegía un horario ocupado y sólo se enteraba al recibir el error de choque | `getAvailability` leía `reservations` directamente, pero la política `reservations_read` sólo permite ver las reservas propias o las del club que administras. Un jugador siempre recibía cero filas | Nuevo RPC `get_cancha_availability`, `security definer`, que devuelve únicamente rangos ocupados sin revelar identidad. El cliente lo consume |
| 4 | **P2** | Confirmar un partido de un jugador cerca del tope de ELO reventaba con violación de constraint | `profiles.elo` tiene `check (elo between 800 and 4000)`, pero el trigger sólo aplicaba `greatest(800, …)`: había piso, no techo | `least(4000, greatest(800, …))` en ambos jugadores |
| 5 | **P2** | Desfase de calendario de 6 horas. A partir de las 18:00 de Acapulco, el servidor (UTC) ya considera el día siguiente: una reserva legítima "para hoy" se rechazaba por fecha pasada y la actividad del día desaparecía del dashboard | Comparaciones contra `current_date`/`localtimestamp` en un servidor UTC para un producto que opera en `America/Mexico_City` | Helpers `public.local_today()` y `public.local_now()` aplicados en las seis validaciones de fecha; en el cliente, `localISODate()` en lugar de `toISOString()` |
| 7 | **P1** | Tras el rebrand, los proyectos nativos seguían con el icono, el splash y el nombre visible anteriores. La app se habría instalado como "Cancha" con el logotipo viejo, y App Review lo marca como metadata inconsistente | `npx cap sync` copia `dist/` dentro de los shells, pero **no** regenera los assets nativos: viven en `android/app/src/main/res` y en el catálogo de assets de iOS, fuera del flujo de build web | `generate-icons.js` ahora también escribe los 6 juegos de mipmaps, el adaptive icon, las 26 variantes de splash de Android y el `AppIcon`/`Splash.imageset` de iOS. `app_name` y `CFBundleDisplayName` pasaron a Acancha. Una prueba nueva lo vigila |
| 6 | **P3** | La vista `public_profiles` era superficie muerta: sin `grant` alguno tras el `revoke all`, y sin uso en el cliente | Resto de una iteración anterior | Eliminada. `find_partners` cubre el descubrimiento con controles de bloqueo y visibilidad |

## Trabajo realizado

### Funcionalidad
Corrección de los flujos de confirmación de resultado, Open Match completo y disponibilidad de
canchas. Alineación de todo el calendario a la zona horaria de la sede.

### Backend y base de datos
Nuevo RPC `get_cancha_availability` con sus `grant`. Helpers `local_today()`/`local_now()`.
Cota superior de ELO. Casts explícitos a enum. Eliminación de la vista muerta. La migración
inicial y `supabase-schema.sql` se mantienen idénticos, y CI ahora lo verifica con `diff`.

### Frontend
`getAvailability` consume el RPC. `localISODate()` compartido para fechas locales
(dashboard, Open Match, panel de club). Identidad Acancha en toda la interfaz: wordmark,
títulos de página, `aria-label`, banner de instalación y encabezados de los paneles.

### Marca
`resources/acancha-logo-master.png` (entregado por el dueño, PNG transparente) es la fuente
única. `generate-icons.js` fue reescrito para derivar de ahí:

- **Web/PWA**: 10 iconos, 2 maskable, 4 splash screens, favicon SVG y portada Open Graph.
- **Nativo**: 6 juegos de mipmaps con adaptive icon (fondo a sangre, `monochrome` para iconos
  temáticos de Android 13+), 26 variantes de splash (retrato/paisaje × claro/oscuro ×
  6 densidades), y en iOS el `AppIcon` de 1024 px **sin canal alfa** —App Store rechaza los
  que lo llevan— más el `Splash.imageset` universal.
- **Tiendas**: icono 1024 de App Store, icono 512 e imagen destacada 1024×500 de Google Play,
  y el wordmark suelto.

El azul marino `#0A1628` se sustituyó por el verde botella `#0D3221` del logotipo en las 86
apariciones, manteniendo el verde de acción `#00873D` y por tanto las relaciones de contraste
ya afinadas. El nombre visible pasó a Acancha en la interfaz, el manifest, `strings.xml` y
`Info.plist`, conservando el identificador `mx.canchapadel.app` para no invalidar los registros
de tienda.

### Seguridad
No se encontraron vulnerabilidades explotables. RLS, autorización servidor y protección de
campos sensibles resistieron las pruebas. El RPC de disponibilidad se diseñó para no ampliar
superficie: devuelve horarios, nunca personas.

### Pruebas
Nuevo `tests/sql/behavior-smoke.sql`: siete grupos que **ejecutan** reserva, disponibilidad,
anti-solapamiento, resultado con confirmación bilateral, cota de ELO, Open Match completo,
autorización de club, métricas de superadmin, validación de marcadores y ranking. Integrado en
`npm run test:schema` y en CI.

Cada corrección se validó reintroduciendo el defecto en una copia del esquema y confirmando que
la batería falla. Una prueba que no falla cuando el defecto vuelve no es una prueba.

### Infraestructura
CI ejecuta el smoke de comportamiento y verifica que la migración y el esquema publicado no
diverjan.

### Documentación
Nuevos: `PROJECT_STATE.md`, `BASELINE_AUDIT.md`, `ENVIRONMENT.md`, `TESTING.md` y este
documento. Actualizados: `README.md`, `architecture.md`, `security.md`, `release-readiness.md`,
`app-stores/human-blockers.md` y la metadata de tiendas.

## Arquitectura final

- **Cliente**: React 18, React Router 7, Vite 8. Estilos en línea con tokens compartidos, sin
  framework de CSS. Estado con hooks; la sesión vive en un `AuthContext`.
- **Backend**: Supabase. PostgreSQL con RLS en las 17 tablas, 20 RPCs `security definer`,
  triggers de alta de perfil, protección de campos y cálculo de ELO. Storage con buckets
  `avatars` y `club-photos` acotados por carpeta y tipo MIME. Una Edge Function
  (`delete-account`) para lo único que requiere clave de servicio.
- **Frontera de confianza**: el navegador y el WebView son no confiables. Precio, cupo,
  solapamiento, ganador, ELO, rol y estado de pago se deciden en la base de datos.
- **Distribución**: PWA con Workbox (`injectManifest`) y shells Capacitor 8 que empaquetan el
  mismo `dist/`. Identificador compartido `mx.canchapadel.app`, versión 1.0.0.

## Validación (resultados reales de esta ejecución)

| Comando | Resultado |
|---|---|
| `npm ci` | ✅ PASS — 549 paquetes |
| `npm run lint` | ✅ PASS — cero advertencias |
| `npm test` | ✅ PASS — 15/15 |
| `npm run test:schema` | ✅ PASS — esquema + seguridad + comportamiento contra PostgreSQL real |
| `npm run build` | ✅ PASS — `dist/` con service worker y 29 entradas precacheadas |
| Typecheck | 🚫 N/A — el proyecto es JavaScript, no TypeScript |
| `npm run release:check` | ❌ NO-GO — faltan las cinco variables de producción. **Esperado**: es un bloqueo externo, no un defecto |
| Flujos críticos verificados | 7/7 en `behavior-smoke.sql` |
| P0 pendientes | 0 |
| P1 pendientes | 0 |

## Bloqueos externos

Nada de esto se puede resolver desde el repositorio.

| # | Bloqueo | Acción exacta |
|---|---|---|
| 1 | No existe backend de producción | Crear un proyecto Supabase dedicado, aplicar `supabase/migrations/202608100001_initial.sql` con la CLI, desplegar la función `delete-account` y configurar `ALLOWED_ORIGINS` |
| 2 | Variables de producción | Crear `.env.production` con los cinco valores reales y ejecutar `npm run release:check` hasta obtener GO |
| 3 | Dominio sin conectar | El sitio vive en `yellowgreen-horse-873325.hostingersite.com`. Apuntar `acanchaapp.site` en Hostinger, verificar HTTPS y que `public/.htaccess` (fallback SPA + headers) se sirva |
| 4 | URLs de Auth | Agregar a la allowlist de Supabase `https://acanchaapp.site/actualizar-contrasena` y `acancha://auth/actualizar-contrasena` |
| 5 | Primer superadmin | Crearlo por un procedimiento auditado de break-glass, nunca desde el navegador |
| 6 | Firma Android | Generar el upload keystore, cargar las cuatro variables `CANCHA_ANDROID_*` en el entorno de release y respaldar la llave. Perderla impide actualizar la app publicada |
| 7 | Firma iOS | Team ID, certificados y perfiles del Account Holder en la máquina de build |
| 8 | Tipo y fecha de la cuenta de Google Play | **Dato decisivo del calendario.** Si es cuenta personal creada después del 13/11/2023, se exigen 12 testers opt-in durante 14 días continuos antes de solicitar producción |
| 9 | Marca "Acancha" | Verificar disponibilidad en IMPI y confirmar la cesión de derechos del diseño del logotipo |
| 10 | Datos legales públicos | Domicilio completo del responsable y correo de soporte monitoreado; sin ellos el aviso de privacidad sigue siendo borrador |
| 11 | Autorización de clubes | Permiso escrito de cada club para usar nombre y fotografías |
| 12 | Cuentas demo para revisión | Tres roles (jugador, club_admin, superadmin) creados en el backend real y cargados en ambas consolas |

## Estado de producción

**READY WITH EXTERNAL ACTIONS.**

El código está listo: compila, pasa lint, pasa 15 pruebas de contrato y 7 grupos de
comportamiento contra PostgreSQL real, no tiene P0 ni P1 conocidos, no tiene secretos, no tiene
mocks en rutas de producción y su documentación describe el sistema tal como quedó.

Ninguno de los 12 bloqueos restantes es un problema de ingeniería. Todos requieren una
credencial, un dominio, una firma o una decisión del dueño.

El siguiente paso concreto es el bloqueo 1: sin backend desplegado, ningún flujo autenticado
puede probarse de punta a punta en infraestructura real, y ése es el requisito del que dependen
casi todos los demás.
