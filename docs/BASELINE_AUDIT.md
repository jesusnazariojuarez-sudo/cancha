# Baseline técnico — Acancha v2

Estado medido **antes** de modificar código, el 10 de agosto de 2026, sobre la rama
`codex/production-readiness`.

## Entorno de medición

| Elemento | Valor |
|---|---|
| Node | v22.22.3 (`engines: >=22.12 <25`) |
| npm | 10.9.8 |
| Gestor / lockfile | npm + `package-lock.json` (549 paquetes, `npm ci` reproducible) |
| PostgreSQL de prueba | 17 embebido (`@embedded-postgres`), equivalente al `postgres:16` de CI |

## Resultados iniciales

| Comando | Resultado | Notas |
|---|---|---|
| `npm ci` | ✅ PASS | 549 paquetes, sin fallos de integridad. Un aviso de deprecación en `glob@11.1.0` (dependencia transitiva de herramientas de build, no de runtime). |
| `npm run lint` | ✅ PASS | ESLint 9 con `--max-warnings=0`, cero hallazgos. |
| `npm test` | ✅ PASS | 11/11 pruebas de Node (`node --test`). |
| `npm run build` | ✅ PASS | Vite 8 + `injectManifest`. Bundle: `index` 147 kB (38.8 kB gzip), `vendor` 179 kB (59.2 kB), `supabase` 207.6 kB (53.6 kB). Service worker 16 kB. |
| `npm run test:schema` | ✅ PASS | Migración completa + `security-smoke.sql` aplicados sin error contra PostgreSQL real. |
| `npm run release:check` | ❌ NO-GO | Faltan `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL`, `VITE_SUPPORT_EMAIL`, `VITE_LEGAL_ADDRESS`. **Bloqueo externo esperado**, no un defecto. |

Un aviso: `inlineDynamicImports option is deprecated, please use codeSplitting: false instead`.
Proviene de `vite-plugin-pwa` al compilar el service worker, no de configuración propia
del repositorio. No afecta el artefacto; se resolverá cuando el plugin actualice su API.

## Conclusión de la fase de baseline

**Toda la batería declarada pasaba en verde.** Esto es importante para entender el resto
de la auditoría: los defectos encontrados después **no eran visibles con las pruebas
existentes**, porque las pruebas de SQL comprobaban que el esquema *se aplicara* y que
ciertos textos *estuvieran presentes*, pero nunca **ejecutaban** los flujos.

Ese fue el hallazgo estructural de esta fase, y motivó `tests/sql/behavior-smoke.sql`
(ver [TESTING.md](./TESTING.md)).

## Nota sobre `npm run build` en entornos Linux

Si el repositorio se clona en macOS y luego se compila dentro de un contenedor Linux
reutilizando el mismo `node_modules`, `rolldown` falla con
`Cannot find module '@rolldown/binding-linux-arm64-gnu'`.

No es un defecto del proyecto: son binarios nativos por plataforma. La solución es
ejecutar `npm ci` dentro del entorno destino en lugar de compartir `node_modules` entre
sistemas operativos. CI ya lo hace correctamente.
