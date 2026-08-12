# Estrategia de pruebas — Acancha v2

## Por qué existe este documento

Antes de esta fase, toda la batería pasaba en verde y aun así la aplicación tenía tres
defectos que rompían flujos centrales. La causa fue una brecha de método, no de esfuerzo:

- `tests/security-schema.test.js` comprueba que **el texto** del SQL contenga ciertos
  controles.
- `tests/sql/security-smoke.sql` comprueba que **el esquema se aplique** y que el alta y el
  escalamiento de rol se comporten bien.
- Nadie **ejecutaba** una reserva, un resultado o un Open Match de punta a punta.

Los tres defectos vivían exactamente en ese hueco: sólo aparecen cuando PostgreSQL ejecuta la
sentencia (un `case` sin cast explícito a enum), cuando RLS filtra una consulta real, o cuando
un valor llega al límite de un constraint. La regla que se sigue ahora: **una prueba que no
ejecuta el flujo no protege el flujo.**

## Capas

| Capa | Archivo | Qué protege |
|---|---|---|
| Contrato de producción | `tests/production-files.test.js` | Manifest PWA con iconos existentes, identificadores nativos consistentes, ausencia de patrones de falso éxito, rutas legales registradas, responsable y contacto en el aviso |
| Contrato de seguridad (estático) | `tests/security-schema.test.js` | RLS declarado en todas las tablas, campos protegidos del perfil, controles de tutor y retención, exclusión anti-solapamiento, pago sólo para `service_role` |
| Aplicación del esquema | `tests/sql/supabase-stubs.sql` + `supabase-schema.sql` | La migración corre completa en una base vacía |
| Seguridad en ejecución | `tests/sql/security-smoke.sql` | Alta segura por trigger, aceptaciones legales, cuenta de tutor no publicable, rechazo de autoescalamiento |
| **Comportamiento en ejecución** | `tests/sql/behavior-smoke.sql` | Los flujos de negocio, ejecutados de verdad |

## Qué cubre `behavior-smoke.sql`

1. **Reserva y disponibilidad.** La reserva nace `pending` y sin pago, con tarifa correcta.
   RLS sigue ocultando reservas ajenas en lectura directa, pero `get_cancha_availability`
   sí reporta el horario ocupado. El traslape sigue bloqueado por el constraint.
2. **Resultado y ELO.** Queda pendiente al enviarse; quien lo envía no puede confirmarlo; el
   ELO no se mueve antes de la confirmación; al confirmar se actualiza y respeta el techo de
   4000 del constraint en lugar de reventar.
3. **Open Match.** Ocupar el último lugar deja `spots_libres = 0` y estado `full`.
4. **Autorización de club.** Un jugador ajeno no puede confirmar una reserva; el admin del
   club sí.
5. **Métricas administrativas.** `get_club_stats` rechaza a un jugador y responde a superadmin.
6. **Validación de dominio.** Marcadores de pádel imposibles y partidos contra uno mismo se
   rechazan.
7. **Ranking.** Sólo aparece quien habilitó `public_profile`.

## Verificación de la propia batería

Las pruebas se validaron reintroduciendo cada defecto por separado en una copia del esquema y
confirmando que la batería falla:

| Defecto reintroducido | Detectado por |
|---|---|
| `case` sin cast a `match_status` | `42804: column "status" is of type public.match_status but expression is of type text` |
| ELO sin techo | `23514: violates check constraint "profiles_elo_check"` |
| `get_cancha_availability` sin resultados | `get_cancha_availability no reporta el horario ocupado (filas=0)` |
| Estado del Open Match fijo en `open` | `Unirse al último lugar no marcó el Open Match como lleno` |

Una prueba que no falla cuando el defecto vuelve no es una prueba.

## Ejecución

```bash
npm run lint          # ESLint, cero advertencias toleradas
npm test              # 15 pruebas de contrato (node --test)
npm run test:schema   # PostgreSQL temporal: esquema + seguridad + comportamiento
npm run build         # Build de producción
npm run check         # lint + test + build
npm run release:check # Puerta de release (requiere .env.production real)
```

`npm run test:schema` necesita `initdb`, `pg_ctl`, `createdb` y `psql` en el `PATH`. En CI se
usa el servicio `postgres:16` en lugar del cluster temporal.

## Lo que sigue sin cubrirse

Estas ausencias son decisiones conscientes, no olvidos:

- **No hay E2E de navegador.** Aportaría confianza sobre navegación y formularios, pero
  requiere un backend desplegado con datos de prueba. Debe añadirse cuando exista staging real.
- **No hay pruebas con tokens JWT reales.** `supabase-stubs.sql` emula `auth.uid()`. La
  semántica coincide, pero conviene repetir el smoke por rol contra staging antes de publicar.
- **No hay pruebas de la Edge Function `delete-account`.** Depende de la Admin API; se valida
  manualmente en el runbook de despliegue.
- **No hay pruebas de accesibilidad automatizadas** ni verificación con lector de pantalla real.
