# Estado del proyecto — Acancha v2

Actualizado: 10 de agosto de 2026. Cada fila indica evidencia verificable, no impresión.

Leyenda: ✅ COMPLETE · 🟡 PARTIAL · 🔴 BROKEN · ⚪ UNKNOWN · 🚫 NOT APPLICABLE

| Área | Estado | Evidencia | Acción |
|---|---|---|---|
| Build de producción | ✅ | `npm run build` genera `dist/` con SW e `injectManifest` (29 entradas precacheadas) | Ninguna |
| Lint | ✅ | `eslint . --max-warnings=0` sin hallazgos | Ninguna |
| Typecheck | 🚫 | Proyecto en JavaScript + JSX; no hay TypeScript ni `tsconfig.json` | No aplica. Lint cubre el análisis estático disponible |
| Pruebas unitarias/contrato | ✅ | 15/15 en `node --test` (`tests/production-files.test.js`, `tests/security-schema.test.js`) | Ninguna |
| Pruebas de esquema | ✅ | `npm run test:schema` aplica la migración completa en PostgreSQL real | Ninguna |
| Pruebas de comportamiento | ✅ | `tests/sql/behavior-smoke.sql` ejercita reserva, resultado, ELO, Open Match, autorización y ranking | Añadidas en esta fase |
| Autenticación | ✅ | Supabase Auth con `persistSession`, `storageKey` propio; alta de perfil vía trigger `handle_new_user` | Requiere proyecto Supabase real |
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
| Marca / identidad | ✅ | Logotipo Acancha como fuente única en `resources/acancha-logo-master.png`; iconos, splash, favicon, OG y assets de tienda generados con `npm run icons` | Ninguna |
| PWA | ✅ | Manifest completo con iconos maskable; SW `injectManifest` | Ninguna |
| Proyectos nativos | ✅ | iOS y Android con `mx.canchapadel.app`, versión 1.0.0, `targetSdk 36`. Icono, splash y nombre visible regenerados con la identidad Acancha | Corregido en esta fase |
| CI/CD | ✅ | GitHub Actions: lint, test, build, `cap sync`, esquema, comportamiento y verificación de sincronía de migración | Ninguna |
| Observabilidad / logging | 🟡 | `audit_events` registra acciones críticas; no hay APM ni agregador de logs | Decisión de producto: aceptado para v1 |
| Documentación | ✅ | Este documento + arquitectura, seguridad, entorno, despliegue, pruebas y auditoría final | Ninguna |
| Backend desplegado | 🔴 | El panel de Hostinger muestra "Conecta una base de datos": no hay Supabase de producción | **Bloqueo externo**: crear proyecto y aplicar migración |
| Dominio | 🔴 | El sitio vive en `yellowgreen-horse-873325.hostingersite.com`; `acanchaapp.site` no está conectado | **Bloqueo externo**: apuntar DNS |
| Variables de producción | 🔴 | `npm run release:check` = NO-GO por 5 variables sin valor real | **Bloqueo externo**: cargar `.env.production` |
| Firma de binarios | 🔴 | Keystore y certificados no están (correctamente) en el repositorio | **Bloqueo externo**: generar y custodiar |
| Pagos | 🚫 | v1 no cobra; `pagado` sólo lo cambia `service_role` | Fuera de alcance de v1 |
| Push notifications | 🚫 | Excluido explícitamente de v1 (H-018) | Fuera de alcance de v1 |

## Resumen

El repositorio no tiene defectos P0 ni P1 conocidos y toda la batería de validación pasa.
Lo que impide publicar no es código: es infraestructura y decisiones externas que sólo
el dueño puede ejecutar. El detalle está en [FINAL_AUDIT.md](./FINAL_AUDIT.md) y
[app-stores/human-blockers.md](./app-stores/human-blockers.md).
