# Modelo de seguridad

## Controles implementados

- RLS habilitado en todas las tablas de aplicación.
- Perfiles privados por defecto; ranking sólo con `public_profile=true`; matching sólo con `discoverable=true`.
- Trigger que bloquea cambios cliente de `role`, email, ELO, victorias, derrotas y estado de cuenta.
- Reservas sin writes directos del jugador; RPC transaccional y exclusión GIST contra solapamientos.
- Pago restringido a `service_role`.
- Resultado con marcadores de pádel validados, idempotencia y confirmación del rival.
- Storage limitado a JPG/PNG/WebP, tamaños máximos y carpetas ligadas a usuario/club.
- Reporte y bloqueo entre usuarios; matching y Open Match respetan bloqueos.
- Edge Function de eliminación con JWT, CORS allowlist y respuestas `no-store`.
- CSP/headers web, HTTPS-only en Android y permisos nativos mínimos.
- Disponibilidad de canchas expuesta por RPC de sólo lectura (`get_cancha_availability`), que
  devuelve rangos horarios sin identidad de quien reservó. Es el punto medio correcto entre
  "el calendario no funciona" y "abrir la tabla `reservations` a cualquier persona autenticada".

## Secretos

Las claves públicas `VITE_*` pueden estar en el bundle. Nunca incluir service role, contraseña de base, credenciales SMTP, certificados, upload key o claves privadas. Los secretos se cargan en Supabase/CI y se rotan después de cualquier exposición sospechada.

## Acceso privilegiado

- Mantener máximo dos cuentas `superadmin` nominativas con MFA.
- No compartir cuentas ni credenciales demo con privilegios en producción.
- Revisar trimestralmente roles, miembros de Supabase, Apple, Google y repositorio.
- Todo ascenso de rol debe tener ticket, aprobador y fecha de revocación si es temporal.

## Verificación

`npm run test:schema` aplica el SQL en una base vacía y comprueba alta segura, consentimiento y rechazo de autoescalamiento. Desde agosto de 2026 también ejecuta `tests/sql/behavior-smoke.sql`, que verifica en ejecución que un jugador ajeno no confirme reservas, que sólo el rival confirme un resultado y que las métricas administrativas rechacen a quien no es superadmin. CI repite migración y ambos smoke tests. Antes de producción, añadir pruebas con tokens reales para cada rol en staging y revisar los logs de auditoría.

## Hallazgos de la auditoría del 10 de agosto de 2026

No se encontraron vulnerabilidades explotables: RLS, autorización servidor y protección de
campos sensibles resistieron las pruebas. Los defectos corregidos fueron de corrección
funcional, no de seguridad. Dos observaciones relevantes:

- `ranking_competitivo` es legible por `anon`. Es intencional (ranking público) y sólo expone
  perfiles con `public_profile = true`, pero conviene revisarlo si alguna vez se decide que el
  ranking requiera sesión.
- Se eliminó la vista `public_profiles`: no tenía `grant` alguno ni la usaba el cliente, así
  que era superficie muerta. `find_partners` cubre el descubrimiento con controles de bloqueo
  y visibilidad.

## Riesgos residuales antes del go-live

- Titular, retención y modelo sin edad mínima mediante cuenta administrada por tutor están definidos; el aviso aún requiere domicilio, correo operativo y revisión de asesoría jurídica.
- Falta integrar observabilidad de errores y alertas de disponibilidad con cuentas reales.
- Backups/PITR y restauración deben probarse en el proyecto Supabase contratado.
- El dominio, email de soporte y cuentas de tienda deben estar bajo control organizacional.
