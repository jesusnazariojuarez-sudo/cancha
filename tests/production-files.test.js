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
  assert.equal(capacitor.appId, 'mx.canchapadel.app')
  assert.match(gradle, /applicationId "mx\.canchapadel\.app"/)
  assert.match(gradle, /versionName "1\.0\.0"/)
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
