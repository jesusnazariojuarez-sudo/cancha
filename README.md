# Cancha

Cancha es una aplicación web progresiva y nativa (Capacitor) para la comunidad de pádel de Acapulco. La versión 2 conecta perfiles, clubes, disponibilidad, solicitudes de reserva, partner matching, Open Matches, torneos, resultados con confirmación bilateral y paneles administrativos a Supabase.

Estado técnico: el código, PWA y proyectos iOS/Android están preparados para un release interno. La publicación pública sigue bloqueada hasta desplegar el backend, configurar dominio/credenciales, aprobar textos legales, firmar binarios y completar QA en las cuentas de tienda. Consulta [release readiness](./docs/release-readiness.md).

## Alcance honesto de v1

- Las reservas se crean de forma atómica y quedan `pending` hasta que el club las confirme.
- Cancha no cobra en esta versión. Ningún botón afirma que hubo un pago; el campo `pagado` sólo puede cambiarlo un servicio privilegiado.
- Un resultado modifica el ELO únicamente cuando el rival lo confirma.
- Invitaciones, inscripciones, Open Matches, reportes, bloqueos y eliminación de cuenta llaman operaciones reales del backend.
- Los clubes y rankings vacíos muestran estados vacíos; no se sustituyen por datos demo.

## Stack

- React 18, React Router 7 y Vite 8.
- Supabase Auth, PostgreSQL/RLS, Storage y Edge Functions.
- PWA con Workbox e `injectManifest`.
- Capacitor 8 para iOS y Android.
- Node.js 22 LTS para CI y release.

## Desarrollo local

```bash
nvm use
npm ci
cp .env.example .env
npm run dev
```

Completa `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_APP_URL` y `VITE_SUPPORT_EMAIL`. Sin credenciales reales las rutas públicas y legales siguen renderizando, pero autenticación y datos quedan deshabilitados.

## Backend

1. Crea un proyecto Supabase dedicado por entorno.
2. Aplica [la migración inicial](./supabase/migrations/202608100001_initial.sql) con la CLI de Supabase o el pipeline aprobado; no pegues cambios ad hoc en producción.
3. Despliega `delete-account` y configura `ALLOWED_ORIGINS`.
4. Añade a la allowlist de Auth:
   - `https://canchapadel.mx/actualizar-contrasena`
   - `canchapadel://auth/actualizar-contrasena`
5. Crea el primer `superadmin` mediante un procedimiento auditado de break-glass, no desde el navegador.

La migración crea buckets, límites, políticas RLS, constraints, triggers y RPCs. `SUPABASE_SERVICE_ROLE_KEY` pertenece exclusivamente al runtime de Edge Functions; nunca debe aparecer en variables `VITE_*`.

## Gates de calidad

```bash
npm run lint
npm test
npm run test:schema
npm run build
npm run cap:sync
npm run release:check
```

- `npm test`: contrato de PWA, nativo, rutas legales y controles estáticos.
- `npm run test:schema`: levanta PostgreSQL temporal y ejecuta toda la migración más smoke tests de seguridad.
- `npm run release:check`: falla deliberadamente si faltan credenciales/URLs reales o quedan placeholders humanos.

## Builds nativos

Identificador compartido: `mx.canchapadel.app`. Versión inicial: `1.0.0` (`versionCode`/`build` 1).

```bash
npm run cap:sync
npm run ios:build
npm run android:bundle
```

La firma no se guarda en el repositorio. Android consume `CANCHA_ANDROID_KEYSTORE`, `CANCHA_ANDROID_KEYSTORE_PASSWORD`, `CANCHA_ANDROID_KEY_ALIAS` y `CANCHA_ANDROID_KEY_PASSWORD`. iOS requiere Team ID, perfiles y certificados del Account Holder.

## Despliegue web

El artefacto es `dist/`. El hosting debe servir `public/.htaccess` o una configuración equivalente con fallback de SPA, HTTPS, headers de seguridad y caché diferenciada: HTML/SW sin caché larga, assets versionados con caché inmutable.

No apuntes el dominio hasta que el entorno de staging pase [el runbook de despliegue](./docs/deployment-runbook.md) y [QA](./docs/qa-checklist.md).

## Documentación

- [Arquitectura](./docs/architecture.md)
- [Modelo de seguridad](./docs/security.md)
- [Despliegue y rollback](./docs/deployment-runbook.md)
- [Operación e incidentes](./docs/operations-runbook.md)
- [QA de release](./docs/qa-checklist.md)
- [Paquete App Store / Google Play](./docs/app-stores/README.md)
- [Bloqueos humanos](./docs/app-stores/human-blockers.md)

## Rutas públicas

`/`, `/login`, `/registro`, `/recuperar-contrasena`, `/actualizar-contrasena`, `/privacidad`, `/terminos`, `/normas-comunidad`, `/soporte` y `/eliminar-cuenta`.

Las rutas de producto requieren sesión. `/admin/club` exige `club_admin` o `superadmin`; `/admin` exige `superadmin`, con validación adicional en RLS.
