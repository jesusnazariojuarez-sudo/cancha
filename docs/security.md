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

## Secretos

Las claves públicas `VITE_*` pueden estar en el bundle. Nunca incluir service role, contraseña de base, credenciales SMTP, certificados, upload key o claves privadas. Los secretos se cargan en Supabase/CI y se rotan después de cualquier exposición sospechada.

## Acceso privilegiado

- Mantener máximo dos cuentas `superadmin` nominativas con MFA.
- No compartir cuentas ni credenciales demo con privilegios en producción.
- Revisar trimestralmente roles, miembros de Supabase, Apple, Google y repositorio.
- Todo ascenso de rol debe tener ticket, aprobador y fecha de revocación si es temporal.

## Verificación

`npm run test:schema` aplica el SQL en una base vacía y comprueba alta segura, consentimiento y rechazo de autoescalamiento. CI repite migración y smoke tests. Antes de producción, añadir pruebas con tokens reales para cada rol en staging y revisar los logs de auditoría.

## Riesgos residuales antes del go-live

- Textos legales, retención y edad mínima requieren aprobación del titular/asesoría.
- Falta integrar observabilidad de errores y alertas de disponibilidad con cuentas reales.
- Backups/PITR y restauración deben probarse en el proyecto Supabase contratado.
- El dominio, email de soporte y cuentas de tienda deben estar bajo control organizacional.
