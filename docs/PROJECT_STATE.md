# Estado del proyecto — Acancha v2

Actualizado: 13 de agosto de 2026. Cada fila indica evidencia verificable, no impresión.

Leyenda: ✅ COMPLETE · 🟡 PARTIAL · 🔴 BROKEN · ⚪ UNKNOWN · 🚫 NOT APPLICABLE

| Área | Estado | Evidencia | Acción |
|---|---|---|---|
| Build de producción | ✅ | `npm run build` genera `dist/` con SW e `injectManifest` (29 entradas precacheadas) | Ninguna |
| Lint | ✅ | `eslint . --max-warnings=0` sin hallazgos | Ninguna |
| Typecheck | 🚫 | Proyecto en JavaScript + JSX; no hay TypeScript ni `tsconfig.json` | No aplica. Lint cubre el análisis estático disponible |
| Pruebas unitarias/contrato | ✅ | 17/17 en `node --test` (`tests/production-files.test.js`, `tests/security-schema.test.js`) | Ninguna |
| Pruebas de esquema | ✅ | `npm run test:schema` aplica la migración completa en PostgreSQL real | Ninguna |
| Pruebas de comportamiento | ✅ | `tests/sql/behavior-smoke.sql` ejercita reserva, resultado, ELO, Open Match, autorización y ranking | Añadidas en esta fase |
| Autenticación | ✅ | Supabase Auth con `persistSession`, `storageKey` propio; alta de perfil vía trigger `handle_new_user`. Site URL y ambas redirect URLs (web y deep link `acancha://`) configuradas | Ninguna |
| Autorización | ✅ | RLS activo en las 17 tablas; escrituras sensibles sólo por RPC `security definer`; `protect_profile_fields` impide escalar rol | Verificado con `security-smoke.sql` |
| Base de datos y migraciones | ✅ | Migración única idempotente; `supabase-schema.sql` y `supabase/migrations/202608100001_initial.sql` idénticos y verificados por CI | Ninguna |
| Reservas | ✅ | RPC atómico con constraint `exclude using gist`; disponibilidad expuesta por `get_cancha_availability` | Corregido en esta fase |
| Resultados y ELO | ✅ | Confirmación bilateral obligatoria; ELO acotado a `[800, 4000]` | Corregido en esta fase |
| Open Match | ✅ | Cupo y estado consistentes al llenarse | Corregido en esta fase |
| Torneos | ✅ | Inscripción con cupo verificado en transacción | Ninguna |
| Partner matching | ✅ | `find_partners` respeta bloqueos, visibilidad y cuentas de tutor | Ninguna |
| Panel de club | ✅ | Confirmar/cancelar reservas, canchas, fotos y resumen del día | Ninguna |
| Panel superadmin | ✅ | Aprobación de clubes, roles, reservas y métricas por RPC restringido | Ninguna |
| UI / responsive | ✅ | Grids colapsan bajo 680–760 px; objetivos táctiles ≥44 px | Ninguna |
| Estados vacío/carga/error | ✅ | Componentes `Loading`, `Empty` y `Feedback` con `role="status"`/`role="alert"` | Ninguna |
| Accesibilidad | 🟡 | Focus visible, `aria-live`, etiquetas y `aria-pressed` presentes | Falta auditoría con lector de pantalla real en dispositivo |
| Manejo de errores | ✅ | Mensajes en español sin filtrar detalles internos; códigos SQL traducidos | Ninguna |
| Seguridad | ✅ | Ver [SECURITY.md](./security.md); CSP, HSTS y headers en `public/.htaccess` | Depende del hosting que los respete |
| Marca / identidad | ✅ | Logotipo Acancha como fuente única en `resources/acancha-logo-master.png`; iconos, splash, favicon, OG, el símbolo del navbar (`public/icons/acancha-symbol.png`) y los assets de tienda salen de `npm run icons`. Una prueba impide volver a redibujar el logotipo a mano en JSX | Ninguna |
| PWA | ✅ | Manifest completo con iconos maskable; SW `injectManifest` | Ninguna |
| Proyectos nativos | ✅ | iOS y Android con `mx.acancha.app`, versión 1.0.0, `targetSdk 36`. Icono, splash y nombre visible regenerados con la identidad Acancha | Corregido en esta fase |
| CI/CD | ✅ | GitHub Actions: lint, test, build, `cap sync`, esquema, comportamiento y verificación de sincronía de migración | Ninguna |
| Observabilidad / logging | 🟡 | `audit_events` registra acciones críticas; no hay APM ni agregador de logs | Decisión de producto: aceptado para v1 |
| Documentación | ✅ | Este documento + arquitectura, seguridad, entorno, despliegue, pruebas y auditoría final | Ninguna |
| Backend desplegado | ✅ | Proyecto `acancha-prod` (`bvawccjzqyfhuazljeva`, us-east-1, PostgreSQL 17.6). `supabase db push` aplicó `202608100001_initial.sql`; `scripts/verify-migration.sql` devuelve `MIGRACION OK` con 17 tablas, 0 sin RLS, 25 funciones y 28 políticas. Edge Function `delete-account` desplegada con `ALLOWED_ORIGINS` | Ninguna |
| Dominio | ✅ | `https://acanchaapp.site` sirve el build de `main` con SSL. Las seis rutas públicas responden 200 escribiendo la URL directa y `.htaccess` aplica el fallback SPA y los headers | Ninguna |
| Variables de producción | ✅ | Las cinco `VITE_*` cargadas en Hostinger, que es donde ocurre el build; comprobado que quedan incrustadas en el bundle publicado, acentos incluidos | Ninguna |
| Release gate | ✅ | `npm run release:check` = `GO técnico`, exit 0, con `VITE_LEGAL_ADDRESS` real | Ninguna |
| Alta de usuarios de punta a punta | ✅ | Registro real en producción: correo de confirmación enviado en 89 ms, confirmado, sesión iniciada; perfil creado por `handle_new_user` y las tres aceptaciones legales escritas en la misma transacción | SMTP propio pendiente antes de abrir a usuarios reales |
| Firma de binarios iOS | ✅ | Team `F858XGHBVL` (individual de pago) en `DEVELOPMENT_TEAM`, firma automática. Certificados *Apple Development* y *Apple Distribution* emitidos, App ID explícito `mx.acancha.app` y perfil de distribución sin dispositivos | Ninguna |
| Build en TestFlight | ✅ | `App.ipa` 1.9 MB, versión 1.0.0 build 1, subido con `altool` el 14 de agosto de 2026. Delivery UUID `8ffe9479-a952-400f-9fb8-e64a27bfa7c1`; `PROCESSINGSTATE: VALID` | QA en dispositivo real pendiente |
| Firma de binarios Android | 🔴 | El keystore de subida no está (correctamente) en el repositorio | **Bloqueo externo**: generar y custodiar. No bloquea iOS |
| Pagos | 🚫 | v1 no cobra; `pagado` sólo lo cambia `service_role` | Fuera de alcance de v1 |
| Push notifications | 🚫 | Excluido explícitamente de v1 (H-018) | Fuera de alcance de v1 |

## Resumen

El repositorio no tiene defectos P0 ni P1 conocidos y toda la batería de validación pasa.
La web está en producción sobre el dominio definitivo y con backend propio: registro,
confirmación por correo, login y recuperación de contraseña funcionan de punta a punta.

Lo que queda para publicar en la App Store no es código: firma de binarios, un SMTP
propio antes de abrir a usuarios reales, y el contenido mínimo (clubes, canchas y cuentas
demo) que necesitan los screenshots. El detalle está en [FINAL_AUDIT.md](./FINAL_AUDIT.md)
y [app-stores/human-blockers.md](./app-stores/human-blockers.md).
