import assert from 'node:assert/strict'
import { readFile, stat } from 'node:fs/promises'
import test from 'node:test'

const readJson = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'))

test('PWA manifest has complete install metadata and local assets', async () => {
  const manifest = await readJson('../public/manifest.json')
  assert.equal(manifest.display, 'standalone')
  assert.ok(manifest.icons.some((icon) => icon.purpose?.includes('maskable')))
  for (const icon of manifest.icons) await stat(new URL(`../public${icon.src}`, import.meta.url))
})

test('native identifiers are consistent', async () => {
  const capacitor = await readJson('../capacitor.config.json')
  const gradle = await readFile(new URL('../android/app/build.gradle', import.meta.url), 'utf8')
  assert.equal(capacitor.appId, 'mx.acancha.app')
  assert.match(gradle, /applicationId "mx\.acancha\.app"/)
  assert.match(gradle, /namespace = "mx\.acancha\.app"/)
  assert.match(gradle, /versionName "1\.0\.0"/)

  // La versión visible tiene que coincidir en las dos tiendas. iOS se quedó en
  // 1.0 mientras Android decía 1.0.0, y eso sólo se nota al comparar fichas ya
  // publicadas, cuando cambiarlo obliga a subir un build nuevo.
  const pbx = await readFile(new URL('../ios/App/App.xcodeproj/project.pbxproj', import.meta.url), 'utf8')
  const versiones = [...pbx.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map((m) => m[1])
  assert.ok(versiones.length > 0, 'el proyecto de Xcode no declara MARKETING_VERSION')
  for (const v of versiones) assert.equal(v, '1.0.0', 'iOS y Android declaran versiones distintas')

  // El identificador tiene que ser el mismo en los tres sitios, o la firma falla
  // con un error que no menciona el bundle ID.
  const plist = await readFile(new URL('../ios/App/App/Info.plist', import.meta.url), 'utf8')
  assert.match(plist, /<string>mx\.acancha\.app<\/string>/)
  const pbxproj = await readFile(new URL('../ios/App/App.xcodeproj/project.pbxproj', import.meta.url), 'utf8')
  assert.match(pbxproj, /PRODUCT_BUNDLE_IDENTIFIER = mx\.acancha\.app;/)
  assert.doesNotMatch(pbxproj, /mx\.canchapadel\.app/, 'quedó el bundle ID anterior en el proyecto de Xcode')

  // El paquete Java tiene que coincidir con el namespace o Gradle no compila.
  const activity = await readFile(new URL('../android/app/src/main/java/mx/acancha/app/MainActivity.java', import.meta.url), 'utf8')
  assert.match(activity, /^package mx\.acancha\.app;/m)
})

test('production source has no known fake-success patterns', async () => {
  const files = ['../src/pages/Pages.jsx', '../src/pages/CanchaDetalle.jsx', '../src/pages/admin/ClubAdmin.jsx']
  const source = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), 'utf8')))).join('\n')
  for (const pattern of [/setBooked\(/, /fakeUrl/, /_MOCK/, /Reservar y pagar/, /Conecta Supabase/]) assert.doesNotMatch(source, pattern)
})

test('legal and account routes are registered', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8')
  for (const route of ['/privacidad', '/terminos', '/soporte', '/normas-comunidad', '/eliminar-cuenta', '/recuperar-contrasena']) assert.ok(app.includes(`path="${route}"`))
})

test('the canonical URL follows the route', async () => {
  // La canónica del HTML es fija. Si la SPA deja de reescribirla, todas las
  // rutas vuelven a declararse como duplicado de la portada.
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8')
  assert.match(app, /link\[rel="canonical"\]/)
  assert.match(app, /<CanonicalUrl \/>/)
  assert.match(app, /useLocation/)
})

test('password recovery always returns to the web, never to the acancha:// scheme', async () => {
  // Verificado en un iPhone real el 14 de agosto de 2026: el salto por el
  // esquema personalizado devolvía "no se encuentra servidor" y dejaba al
  // usuario sin salida —no puede entrar para arreglarlo desde dentro—. El
  // enlace web completa el flujo siempre, y después inicia sesión en la app.
  //
  // El esquema sigue registrado en Info.plist y en la allowlist de Supabase, y
  // el listener appUrlOpen sigue vivo, así que esta prueba mira SÓLO el
  // redirectTo de la recuperación, no la existencia del esquema.
  const source = await readFile(new URL('../src/pages/legal/AccountPages.jsx', import.meta.url), 'utf8')
  const recovery = source.slice(source.indexOf('export function PasswordRecovery'), source.indexOf('export function UpdatePassword'))
  assert.ok(recovery.length > 0, 'no se encontró el componente PasswordRecovery')

  // Se quitan los comentarios antes de mirar: el propio código explica por qué
  // se abandonó el esquema, y esa explicación no puede hacer fallar la prueba.
  const codigo = recovery.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  assert.doesNotMatch(codigo, /acancha:\/\//, 'la recuperación volvió a apuntar al esquema nativo')
  assert.match(codigo, /resetPasswordForEmail/)

  // El origen tiene que salir de VITE_APP_URL. Con sólo window.location.origin,
  // en la app nativa sería capacitor://localhost y el correo llevaría a un
  // enlace que ningún navegador puede abrir.
  assert.match(codigo, /import\.meta\.env\.VITE_APP_URL/, 'el redirectTo debe derivar de VITE_APP_URL')
  assert.match(codigo, /\/actualizar-contrasena/)
})

test('court availability is read through the RPC, never straight off the table', async () => {
  // RLS sólo deja ver las reservas propias. Si el calendario vuelve a consultar
  // `reservations` directamente, mostrará todos los horarios como libres.
  const client = await readFile(new URL('../src/lib/supabase.js', import.meta.url), 'utf8')
  const availability = client.slice(client.indexOf('export const getAvailability'), client.indexOf('export const createReservation'))
  assert.match(availability, /supabase\.rpc\('get_cancha_availability'/)
  assert.doesNotMatch(availability, /\.from\('reservations'\)/)

  const schema = await readFile(new URL('../supabase-schema.sql', import.meta.url), 'utf8')
  assert.match(schema, /create or replace function public\.get_cancha_availability\(p_cancha_id uuid, p_fecha date\)/)
  assert.match(schema, /public\.get_cancha_availability\(uuid,date\)[^;]*to authenticated/)
})

test('published schema and initial migration stay identical', async () => {
  const schema = await readFile(new URL('../supabase-schema.sql', import.meta.url), 'utf8')
  const migration = await readFile(new URL('../supabase/migrations/202608100001_initial.sql', import.meta.url), 'utf8')
  assert.equal(schema, migration, 'supabase-schema.sql y la migración inicial divergieron')
})

test('brand assets derive from the single Acancha master file', async () => {
  await stat(new URL('../resources/acancha-logo-master.png', import.meta.url))
  const generator = await readFile(new URL('../generate-icons.js', import.meta.url), 'utf8')
  assert.match(generator, /acancha-logo-master\.png/)
  const manifest = await readJson('../public/manifest.json')
  assert.equal(manifest.short_name, 'Acancha')
  const capacitor = await readJson('../capacitor.config.json')
  assert.equal(capacitor.appName, 'Acancha')

  // El símbolo suelto que pinta la interfaz sale del mismo maestro.
  await stat(new URL('../public/icons/acancha-symbol.png', import.meta.url))
  assert.match(generator, /acancha-symbol\.png/)
})

test('the logo is never redrawn by hand in the interface', async () => {
  // Una copia dibujada a ojo se desvía del maestro: pierde la proporción
  // trapezoidal de la cancha y afina la red hasta que desaparece a 19 px.
  // La insignia tiene que pintar el PNG derivado, no trazos escritos en JSX.
  for (const file of ['../src/components/Navbar.jsx', '../src/App.jsx']) {
    const source = await readFile(new URL(file, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /<svg/, `${file} redibuja el logotipo en JSX`)
    assert.match(source, /src="\/icons\/acancha-symbol\.png"/)
  }
})

test('native shells carry the Acancha name and freshly generated icons', async () => {
  // `cap sync` copia dist/ pero no regenera icono ni splash nativos: si esto se
  // rompe, la app se instala con la identidad anterior y la tienda la rechaza.
  const strings = await readFile(new URL('../android/app/src/main/res/values/strings.xml', import.meta.url), 'utf8')
  assert.match(strings, /<string name="app_name">Acancha<\/string>/)
  assert.match(strings, /<string name="title_activity_main">Acancha<\/string>/)

  const plist = await readFile(new URL('../ios/App/App/Info.plist', import.meta.url), 'utf8')
  assert.match(plist, /<key>CFBundleDisplayName<\/key>\s*<string>Acancha<\/string>/)

  const launcherBackground = await readFile(new URL('../android/app/src/main/res/values/ic_launcher_background.xml', import.meta.url), 'utf8')
  assert.match(launcherBackground, /#0D3221/)

  const adaptive = await readFile(new URL('../android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml', import.meta.url), 'utf8')
  assert.doesNotMatch(adaptive, /inset/, 'el fondo del adaptive icon debe sangrar hasta el borde')

  // El icono de App Store no admite canal alfa (colour type 6 = RGBA).
  const appIcon = await readFile(new URL('../ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png', import.meta.url))
  assert.equal(appIcon.readUInt32BE(16), 1024, 'el icono de iOS debe medir 1024×1024')
  assert.notEqual(appIcon[25], 6, 'el icono de iOS no debe llevar canal alfa')
})

test('privacy notice identifies the controller, retention and guardian flow', async () => {
  const legal = await readFile(new URL('../src/pages/legal/LegalPages.jsx', import.meta.url), 'utf8')
  const constants = await readFile(new URL('../src/pages/legal/legalContent.js', import.meta.url), 'utf8')
  const register = await readFile(new URL('../src/pages/Register.jsx', import.meta.url), 'utf8')
  assert.match(constants, /Jesús Nazario Juárez/)
  assert.match(constants, /\+527442960920/)
  assert.match(legal, /Backups cifrados/)
  assert.match(register, /accountHolderType/)
  assert.match(register, /guardian_consent_version/)
})
