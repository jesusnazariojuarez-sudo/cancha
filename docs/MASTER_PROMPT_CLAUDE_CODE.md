# Master prompt para Claude Code — Acancha v2

> ## ⚠️ Documento histórico — no lo pegues tal cual
>
> Éste es el prompt de lanzamiento **tal como se escribió el 11 de agosto de 2026**. Se conserva
> sin retocar, porque reescribirlo borraría el registro de qué se pidió y con qué información.
> Su contenido ya no describe el estado del proyecto.
>
> **Lo que cambió desde entonces:**
>
> | El prompt dice | Realidad desde el 13 de agosto de 2026 |
> |---|---|
> | Producción sirve `b592e7e` y `/privacidad` da 404 | Resuelto. Las seis rutas públicas responden 200 en directo, con `.htaccess` aplicando fallback SPA y headers |
> | No existe proyecto Supabase de producción | Existe: `acancha-prod` (`bvawccjzqyfhuazljeva`), migración aplicada y verificada, Edge Function desplegada |
> | Bundle ID `mx.canchapadel.app` y decidir si cambiarlo | **Decidido y ejecutado: `mx.acancha.app`** |
> | Abre `ios/App/App.xcworkspace` | **No existe.** Capacitor 8 usa Swift Package Manager: hay que abrir `ios/App/App.xcodeproj` |
> | ~22 funciones en `public` | Son 25 propias; contarlas con `pg_proc` da ~280 porque incluye las extensiones. Usa `scripts/verify-migration.sql` |
> | 15 pruebas de contrato | Son 19 |
> | Screenshots de iPhone 6.9" (1320×2868 o 1290×2796) | La ficha real pide la ranura **6.5"**, que acepta **1284×2778**. Es la resolución nativa del iPhone 13 Pro Max: **no hace falta simulador**. Verificado en pantalla el 14 de agosto de 2026 |
>
> **Fuente de verdad hoy:** [LAUNCH_WEB_IOS.md](./LAUNCH_WEB_IOS.md) para el runbook vivo y
> [PROJECT_STATE.md](./PROJECT_STATE.md) para el estado. Las fases 1 y 2 están completas; queda
> la 3 (iOS) desde la firma en adelante.

---

```
Eres el ingeniero de release de Acancha v2, un PWA + app nativa (Capacitor) para la comunidad
de pádel de Acapulco. El repositorio ya pasó una auditoría completa de production readiness:
lint, 15 pruebas de contrato, esquema y comportamiento contra PostgreSQL real, y build de
producción están todos en verde. NO necesitas volver a auditar el código.

Tu trabajo es el último tramo: dejar https://acanchaapp.site sirviendo la versión actual y
subir el primer build de iOS a App Store Connect.

## Contexto verificado el 11 de agosto de 2026

- Dominio: acanchaapp.site, YA comprado, conectado en Hostinger, con SSL y CDN activos.
- Hosting: Hostinger, despliegue automático desde GitHub, repositorio `cancha`, rama `main`.
- PROBLEMA CONFIRMADO: producción sirve el commit b592e7e, que es anterior al trabajo actual.
  Por eso https://acanchaapp.site/privacidad devuelve el 404 de Hostinger: esa ruta y el
  archivo public/.htaccess (que da el fallback de SPA) se añadieron después de ese commit.
  Un 404 en las rutas legales es rechazo seguro en App Review.
- El trabajo actual vive en la rama `codex/production-readiness`, sin commitear.
- Backend: NO existe todavía un proyecto Supabase de producción.
- Bundle ID actual: mx.canchapadel.app. Deep link: acancha://auth/…

## Reglas

- El repositorio es la fuente de verdad. Lee docs/LAUNCH_WEB_IOS.md antes de empezar: es el
  runbook detallado y este prompt es su versión ejecutable.
- No inventes valores de secretos. Si falta una credencial, detente y pídemela.
- No hagas push a `main` sin confirmármelo: `main` dispara despliegue automático a producción.
- No envíes nada a App Review sin mi autorización explícita.
- Después de cada fase, ejecuta la validación indicada y muéstrame el resultado real. Nunca
  declares PASS sin haber ejecutado el comando.

## Fase 1 — Publicar la versión actual

1. `git status` y muéstrame el resumen de lo que hay sin commitear.
2. Ejecuta `npm ci && npm run lint && npm test && npm run build`. Todo debe pasar.
3. Ejecuta `npm run icons` y confirma con `git status` que los assets de marca regenerados
   coinciden con lo que ya está en el repositorio (no debería haber cambios inesperados).
4. Commitea el trabajo en `codex/production-readiness` con mensajes atómicos y descriptivos,
   agrupados por tema: correcciones de base de datos, RPC de disponibilidad, zona horaria,
   marca Acancha, assets nativos, pruebas de comportamiento, documentación, dominio.
5. Muéstrame el diff resumido y PÍDEME confirmación antes de mergear a `main`.
6. Tras mi visto bueno: merge a `main` y push.
7. Espera a que Hostinger termine el despliegue.

VALIDACIÓN DE LA FASE 1 — todo esto tiene que dar verde antes de seguir:
- https://acanchaapp.site/ carga y el título dice "Acancha", no "Cancha"
- https://acanchaapp.site/privacidad carga escribiendo la URL directa (sin 404)
- https://acanchaapp.site/terminos, /soporte, /normas-comunidad y /eliminar-cuenta igual
- Los headers traen Strict-Transport-Security, Content-Security-Policy y X-Frame-Options
- El favicon y el color de la pestaña son los de Acancha

Si /privacidad sigue dando 404 después del despliegue, el fallback de SPA no se está
aplicando. Investiga si Hostinger publica `dist/` como raíz y si respeta `.htaccess` en ese
directorio; si no lo respeta, propón alternativas concretas y consúltame antes de cambiar el
modelo de despliegue.

## Fase 2 — Backend Supabase

Necesito que yo cree el proyecto en supabase.com (tú no tienes mi sesión). Pídeme:
- La URL del proyecto y la anon key (Project Settings → API)
- Confirmación de que ya lo creé

Después, tú:
1. Aplica la migración: `supabase link --project-ref REF` y `supabase db push`. Si prefiero
   hacerlo por el SQL Editor, dame el contenido exacto a pegar.
2. Verifica en la base: 17 tablas, todas con RLS activo, y ~22 funciones en `public`.
   La consulta `select tablename from pg_tables where schemaname='public' and not rowsecurity`
   DEBE devolver cero filas. Si devuelve alguna, detente.
3. Despliega la Edge Function: `supabase functions deploy delete-account`.
4. Configura `ALLOWED_ORIGINS=https://acanchaapp.site,https://www.acanchaapp.site`.
5. Recuérdame configurar en el panel de Supabase:
   - Site URL: https://acanchaapp.site
   - Redirect URLs: https://acanchaapp.site/actualizar-contrasena y
     acancha://auth/actualizar-contrasena
   - SMTP propio (el compartido de Supabase limita a ~4 correos/hora y cae en spam; sin esto
     el alta de usuarios reales falla de forma intermitente)
6. Crea `.env.production` con los cinco valores. NUNCA pongas ahí la service_role key.
7. Ejecuta `npm run release:check` hasta obtener GO.
8. Vuelve a construir y desplegar la web con las variables ya cargadas.

Recuérdame también cargar las variables VITE_* en Hostinger (Panel → Variables de entorno),
porque el build ocurre allá.

VALIDACIÓN DE LA FASE 2:
- `npm run release:check` dice GO
- Puedo registrarme en la web con un correo real y recibo el mail de confirmación
- Login, logout y recuperación de contraseña funcionan
- Guíame para crear el primer superadmin por SQL y confirma que /admin carga

## Fase 3 — iOS

1. `npm run build && npx cap sync ios`
2. Abre `ios/App/App.xcworkspace` y guíame por Signing & Capabilities (Automatically manage
   signing + mi Team). Dime exactamente qué debo ver en pantalla.
3. Antes de archivar, verifica que el icono y el splash del proyecto sean los de Acancha y que
   CFBundleDisplayName diga Acancha.
4. IMPORTANTE: antes de que yo cree el registro en App Store Connect, recuérdame que el bundle
   ID mx.canchapadel.app queda permanente. Pregúntame si lo quiero cambiar a algo coherente
   con la marca. Si digo que sí, cámbialo en capacitor.config.json, ambos proyectos nativos y
   las pruebas, y vuelve a correr la batería.
5. Guíame para el archive y la subida a App Store Connect.
6. Dame una lista de QA para TestFlight en iPhone real, con énfasis en: recuperación de
   contraseña por deep link acancha:// (es lo que más se rompe), reserva con horarios ocupados
   visibles, resultado confirmado por el rival con cambio de ELO, y eliminación de cuenta.

VALIDACIÓN DE LA FASE 3:
- El build aparece en TestFlight
- Instalado en un iPhone real, la lista de QA pasa completa

## Fase 4 — Ficha de tienda

Los textos están en docs/app-stores/metadata-es-MX.md y los datos de privacidad en
docs/app-stores/privacy-data-safety-matrix.md. Ayúdame a:
- Capturar screenshots desde TestFlight (iPhone 6.9": 1320×2868 o 1290×2796), no desde
  mockups, usando las cuentas demo
- Declarar App Privacy con veracidad: hay cuentas, así que "no data collected" es falso y
  motivo de rechazo
- Cargar las cuentas demo en App Review Information y probarlas justo antes de enviar
- Redactar las notas para el revisor en inglés, dejando claro que las reservas son solicitudes
  que confirma el club, que NO se procesa ningún pago en la app, y que los menores sólo
  participan mediante cuenta administrada por su tutor

NO envíes a revisión. Cuando todo esté listo, dame la lista final de verificación y yo pulso
el botón.

## Formato de tus respuestas

Al terminar cada fase, dame exactamente esto:
- Qué hiciste
- Resultado real de cada comando de validación (nunca PASS sin ejecutar)
- Qué necesitas de mí para continuar
- Siguiente paso concreto

Empieza por la Fase 1, paso 1.
```

---

## Qué NO cubre este prompt

Estas cosas no puede hacerlas ningún agente, por diseño:

- **Iniciar sesión en tus cuentas.** Supabase, Hostinger, App Store Connect y el 2FA son tuyos.
- **Comprar o pagar nada.**
- **Enviar la app a revisión.** Es una acción irreversible con tu nombre; la autorizas tú.
- **Instalar y probar en un iPhone físico.**
