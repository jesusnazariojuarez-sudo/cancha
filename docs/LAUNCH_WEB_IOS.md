# Runbook de lanzamiento — Web + App Store

Alcance: dejar `https://acanchaapp.site` en producción y la app iOS en revisión de Apple.
Google Play queda para después, sin bloquear nada de esto.

Dominio: `acanchaapp.site` · Deep link: `acancha://auth/…` · Bundle ID actual: `mx.acancha.app`

Marca cada paso al terminarlo. El orden **importa**: Apple rechaza bajo *App Completeness*
(guideline 2.1) un binario cuyo backend no responde, así que el backend y el dominio van antes
que cualquier build.

---

## Paso 0 — Decisión tomada: el bundle ID es `mx.acancha.app`

El identificador era `mx.canchapadel.app`, heredado del nombre anterior. **El 13 de agosto de
2026 se cambió a `mx.acancha.app`**, antes de crear el registro en App Store Connect, que es el
punto sin retorno: una vez creado, el identificador queda permanente y no se puede cambiar ni
reutilizar nunca más.

Se descartó `site.acanchaapp.app` por repetir "app" y sonar forzado. Los bundle ID no se validan
contra DNS, así que no hace falta poseer `acancha.mx`.

El cambio tocó ocho sitios: `capacitor.config.json`, las dos configuraciones del `pbxproj`, el
`CFBundleURLName` de `Info.plist`, `namespace` y `applicationId` en `build.gradle`,
`package_name` y `custom_url_scheme` en `strings.xml`, y el paquete Java, que se movió a
`mx/acancha/app` porque Gradle exige que coincida con el `namespace`. La prueba `native
identifiers are consistent` lo verifica en los tres proyectos y falla si reaparece el anterior.

- [x] Decisión tomada — `mx.acancha.app`, 13 de agosto de 2026

---

## Paso 1 — Crear el proyecto Supabase

1. En [supabase.com](https://supabase.com) crea un proyecto nuevo. Región: **East US (North
   Virginia)** o la más cercana a México; evita regiones europeas por latencia.
2. Nombre sugerido: `acancha-prod`.
3. Guarda la contraseña de la base de datos en tu gestor de contraseñas. Supabase **no** la
   vuelve a mostrar.
4. Espera a que el proyecto termine de aprovisionarse (~2 minutos).

- [x] Proyecto creado
- [x] Contraseña de base guardada

---

## Paso 2 — Aplicar el esquema

Opción A (recomendada, con CLI):

```bash
npm i -g supabase
supabase login
supabase link --project-ref TU_PROJECT_REF
supabase db push
```

Opción B (sin CLI): abre **SQL Editor** en el panel de Supabase, pega el contenido completo de
`supabase/migrations/202608100001_initial.sql` y ejecútalo. Es una sola transacción: o entra
todo o no entra nada.

Verifica después pegando `scripts/verify-migration.sql` completo en el SQL Editor (o con
`psql "$DATABASE_URL" -f scripts/verify-migration.sql`). Comprueba de una vez las 17 tablas,
que ninguna se quede sin RLS, que ninguna tenga RLS sin políticas, que estén las 25 funciones
de la aplicación y que `local_today()` devuelva la fecha de Acapulco. Si algo falta, lanza una
excepción enumerando exactamente qué; si todo está bien, devuelve una fila de resumen.

Debe terminar en:

```
 veredicto    | tablas | tablas_sin_rls | funciones_propias | politicas_rls | vistas
--------------+--------+----------------+-------------------+---------------+--------
 MIGRACION OK |     17 |              0 |                25 |            28 |      1
```

No cuentes las funciones con `select count(*) from pg_proc where pronamespace =
'public'::regnamespace`: devuelve unas 280, porque pgcrypto, pg_trgm y btree_gist instalan las
suyas en `public`. El script excluye los objetos que pertenecen a una extensión.

Si `tablas_sin_rls` no es 0, hay RLS apagado y no debes continuar.

- [x] Migración aplicada
- [x] `verify-migration.sql` en MIGRACION OK

---

## Paso 3 — Configurar Auth

En **Authentication → URL Configuration**:

- Site URL: `https://acanchaapp.site`
- Redirect URLs (añade las dos):
  - `https://acanchaapp.site/actualizar-contrasena`
  - `acancha://auth/actualizar-contrasena`

En **Authentication → Providers → Email**: deja "Confirm email" activado.

En **Authentication → Emails**: por defecto Supabase usa su SMTP compartido, que tiene límite
de ~4 correos por hora y suele caer en spam. Para producción configura SMTP propio (Resend,
Postmark o SendGrid). Sin esto, el alta de usuarios reales falla de forma intermitente y es
muy difícil de diagnosticar.

- [x] Site URL y redirects configurados
- [ ] SMTP propio configurado

---

## Paso 4 — Desplegar la Edge Function

```bash
supabase functions deploy delete-account
supabase secrets set ALLOWED_ORIGINS="https://acanchaapp.site,https://www.acanchaapp.site"
```

`SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` las inyecta Supabase sola.
Nunca las escribas en un archivo del repositorio.

Apple exige que la eliminación de cuenta funcione desde dentro de la app. Este es el endpoint
que la implementa: si no está desplegado, la revisión falla.

- [x] Función desplegada
- [x] `ALLOWED_ORIGINS` configurado

---

## Paso 5 — Variables de producción

Crea `.env.production` en la raíz (está en `.gitignore`, no se sube):

```bash
VITE_SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_ANON_PUBLICA
VITE_APP_URL=https://acanchaapp.site
VITE_SUPPORT_EMAIL=acanchaapp@gmail.com
VITE_LEGAL_ADDRESS=TU_DOMICILIO_COMPLETO
```

La `anon key` está en **Project Settings → API**. Es pública por diseño; la seguridad real vive
en RLS. La `service_role` de esa misma pantalla **nunca** va aquí.

`VITE_LEGAL_ADDRESS` es tu domicilio fiscal o de contacto completo. Sin él, el aviso de
privacidad queda marcado como borrador y Apple lo puede observar.

Verifica:

```bash
npm run release:check
```

Debe decir `RELEASE GATE: GO técnico`. Si sigue en NO-GO, te dice exactamente qué falta.

- [x] `.env.production` creado
- [x] `release:check` en GO

---

## Paso 6 — Conectar el dominio en Hostinger

1. En el panel de Hostinger, en tu sitio, pulsa **Conectar dominio**.
2. Registra `acanchaapp.site` o apunta sus nameservers a Hostinger.
3. Espera la propagación DNS (de minutos a 24 h) y confirma que el SSL quede emitido.
4. Verifica que `https://acanchaapp.site` cargue y que el candado sea válido.

**Comprobación crítica del fallback SPA.** Abre directamente
`https://acanchaapp.site/privacidad` (escribiendo la URL, no navegando desde el inicio). Si da
404, el servidor no está aplicando `public/.htaccess` y hay que arreglarlo antes de seguir:
Apple abre las URLs legales directamente y un 404 es rechazo seguro.

Comprueba también los headers:

```bash
curl -sI https://acanchaapp.site | grep -i "strict-transport\|content-security\|x-frame"
```

- [x] Dominio resolviendo con HTTPS
- [x] `/privacidad` y `/terminos` cargan directo
- [x] Headers de seguridad presentes

---

## Paso 7 — Desplegar la web

```bash
npm ci
npm run check          # lint + test + build
npm run release:check  # debe estar en GO
```

Hostinger está conectado a GitHub con despliegue automático desde `main`, así que basta con
mergear la rama. Confirma en el panel que el despliegue quedó en verde y que el commit es el
correcto.

Después, en el navegador: recarga con **Ctrl/Cmd + Shift + R** para saltarte el service worker
viejo, y comprueba que el icono, el nombre y el color sean los de Acancha.

- [x] Web desplegada con la identidad nueva
- [x] Registro, login y recuperación de contraseña funcionan de punta a punta

---

## Paso 8 — Crear el primer superadmin

Ningún usuario nace con privilegios: es intencional. Regístrate normalmente en la web y luego,
en el SQL Editor de Supabase:

```sql
update public.profiles
set role = 'superadmin'
where email = 'tu-correo@ejemplo.com';
```

Verifica que `/admin` cargue. A partir de aquí puedes crear clubes y aprobarlos desde la
interfaz, sin volver a tocar SQL.

- [x] Superadmin creado y `/admin` accesible

---

## Paso 9 — Datos reales mínimos

Antes de los screenshots necesitas contenido real. Con la cuenta superadmin:

1. Crea al menos **2 clubes** con datos verdaderos y asígnales un administrador.
2. Añade **2–3 canchas** por club, con precios reales.
3. Aprueba los clubes (el botón exige que tengan al menos una cancha).
4. Crea **3 cuentas demo** —jugador, club_admin, superadmin— con contraseñas que puedas
   entregar a Apple.

Sin esto los screenshots saldrían con estados vacíos, y una ficha que muestra pantallas vacías
se lee como app incompleta.

- [ ] 2 clubes aprobados con canchas
- [ ] 3 cuentas demo creadas y anotadas

---

## Paso 10 — Certificados y perfil de iOS

En tu Mac, con Xcode:

1. Xcode → Settings → Accounts → añade tu Apple ID de desarrollador.
2. Abre `ios/App/App.xcodeproj`. **No busques un `.xcworkspace`**: Capacitor 8 resuelve los
   plugins con Swift Package Manager (`ios/App/CapApp-SPM/Package.swift`) y ya no genera
   `Podfile` ni workspace. Xcode descarga los paquetes solo al abrir el proyecto.
3. Selecciona el target **App** → pestaña **Signing & Capabilities**.
4. Marca **Automatically manage signing** y elige tu Team.
5. Confirma que el Bundle Identifier coincide con el del paso 0.

Xcode genera y descarga certificados y perfiles solo. No necesitas crearlos a mano en el portal
salvo que uses firma manual.

- [x] Signing configurado sin errores en Xcode

---

## Paso 11 — Crear el registro en App Store Connect

En [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → **Apps → +**:

| Campo | Valor |
|---|---|
| Plataforma | iOS |
| Nombre | `Acancha` (30 caracteres máx.; verifica que esté libre) |
| Idioma principal | Español (México) |
| Bundle ID | el del paso 0 |
| SKU | `ACANCHA-IOS-001` (interno, no lo ve nadie) |
| Acceso de usuario | Full Access |

> Si el nombre `Acancha` estuviera ocupado, Apple lo dirá aquí. Alternativas: `Acancha Pádel`
> o `Acancha — Pádel Acapulco`.

- [x] App creada en App Store Connect

---

## Paso 12 — Compilar y subir

```bash
npm run build
npx cap sync ios
npm run ios:build
```

O directamente desde Xcode: **Product → Archive → Distribute App → App Store Connect**.

Antes de archivar, sube el número de build si ya subiste uno antes: Apple rechaza builds con
número repetido.

Tras subir, el binario tarda 10–30 minutos en aparecer en TestFlight mientras Apple lo procesa.

- [x] Build subido y procesado

---

## Paso 13 — Probar en TestFlight

Instálalo en un iPhone real y verifica, como mínimo:

- Registro con correo nuevo y confirmación por email
- Login y logout
- Recuperación de contraseña **por deep link** (`acancha://`) — es lo que más se rompe
- Reservar una cancha y ver que los horarios ocupados aparecen bloqueados
- Con dos cuentas: enviar resultado y confirmarlo desde la otra; comprobar que el ELO cambia
- Eliminar cuenta desde la app y confirmar que ya no puedes iniciar sesión
- Girar el dispositivo, modo oscuro, y con el avión activado (estados de error)

Si algo falla aquí, arréglalo antes de enviar a revisión. Un rechazo cuesta días.

- [ ] QA en dispositivo real completo

---

## Paso 14 — Ficha de la App Store

Los textos aprobados están en `docs/app-stores/metadata-es-MX.md`. Los datos de privacidad, en
`docs/app-stores/privacy-data-safety-matrix.md`.

**Screenshots.** La ranura que App Store Connect muestra para esta ficha es **iPhone 6.5"**, y
acepta `1242×2688`, `2688×1242`, `1284×2778` o `2778×1284` (verificado en pantalla el 14 de
agosto de 2026).

Eso resuelve un problema que dábamos por hecho: el iPhone 13 Pro Max captura exactamente
**1284×2778**, que está en esa lista. **No hace falta simulador** — sirven las capturas del
teléfono que ya tienes en la mano, que además son las del build real.

Antes de capturar, abre *View All Sizes in Media Manager* y comprueba si hay alguna ranura
adicional marcada como obligatoria; Apple ha ido moviendo qué tamaño exige y la ficha manda
sobre cualquier documentación, incluida ésta.

Cápturalas desde el build de TestFlight con las cuentas demo, nunca desde mockups. Cinco
pantallas sugeridas: inicio, buscar partner, reservar cancha, ranking, perfil.

**App Privacy.** Declara lo que realmente recolectas: correo, nombre, teléfono opcional, foto
de perfil opcional, y datos de uso deportivo. Todo vinculado a la identidad. **No** declares
"no data collected": hay cuentas, y esa declaración falsa es motivo de rechazo.

**App Review Information.** Aquí van las cuentas demo del paso 9. Sin credenciales que
funcionen, el revisor no puede entrar y rechaza automáticamente.

**Notas para el revisor.** Explica en inglés: que es una app de comunidad de pádel en Acapulco,
que las reservas son solicitudes que el club confirma y que **no se procesa ningún pago en la
app**, y que los menores sólo participan mediante cuenta administrada por madre, padre o tutor.
Hay un borrador en `docs/app-stores/review-notes-and-demo-accounts.md`.

**Clasificación por edad.** La app tiene contenido generado por usuarios (perfiles, mensajes en
invitaciones, reportes). Declara UGC con moderación; tienes reportar y bloquear implementados.

- [ ] Screenshots capturados del build real
- [ ] App Privacy declarado con veracidad
- [ ] Cuentas demo cargadas y probadas
- [ ] Notas para el revisor escritas

---

## Paso 15 — Enviar a revisión

Última verificación antes de pulsar el botón:

- [x] `https://acanchaapp.site/privacidad` y `/terminos` cargan directo, sin 404
- [x] `https://acanchaapp.site/eliminar-cuenta` funciona sin sesión iniciada
- [ ] Las cuentas demo entran hoy (pruébalas justo antes de enviar)
- [x] El backend está en pie y responde
- [ ] Los screenshots corresponden al build que estás enviando

Enviar. Apple suele responder en 24–48 horas. Puede pedir aclaraciones: contesta rápido, es
parte normal del proceso.

- [ ] Enviado a revisión

---

## Después: Google Play

Cuando quieras retomarlo, el orden es más corto porque el backend, el dominio y los assets ya
estarán hechos: generar el keystore → `npm run android:bundle` → crear la app en Play Console →
subir el AAB → Data Safety → screenshots (sirven los mismos) → enviar.

El único dato que puede alargarlo son las semanas de prueba cerrada si tu cuenta resulta ser
personal creada después del 13/11/2023. Está explicado en
[human-blockers.md](./app-stores/human-blockers.md).

---

## Si algo se rompe

| Síntoma | Causa más probable |
|---|---|
| `/privacidad` da 404 en directo | El hosting no aplica `.htaccess`; falta el fallback SPA |
| El registro no envía correo | SMTP compartido de Supabase agotado; configura SMTP propio |
| "Falta configurar VITE_SUPABASE_URL" en producción | El build se hizo sin `.env.production` |
| El deep link no abre la app | El esquema `acancha` no quedó en la allowlist de Supabase |
| Todos los horarios aparecen libres | El RPC `get_cancha_availability` no se aplicó; revisa la migración |
| La app se instala con el icono viejo | Faltó `npm run icons` antes de `npx cap sync` |
