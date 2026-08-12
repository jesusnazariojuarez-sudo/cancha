import { access, readFile } from 'node:fs/promises'

const failures = []
const placeholderPattern = /placeholder|your-project|tu-proyecto|example\.com|tu_clave|tu-dominio|pendiente|domicilio_completo/i
const requiredEnv = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'VITE_APP_URL',
  'VITE_SUPPORT_EMAIL',
  'VITE_LEGAL_ADDRESS',
]
for (const key of requiredEnv) {
  const value = process.env[key]?.trim()
  if (!value || placeholderPattern.test(value)) failures.push(`${key}: falta un valor real`)
}
if (process.env.VITE_SUPABASE_URL && !process.env.VITE_SUPABASE_URL.startsWith('https://')) failures.push('VITE_SUPABASE_URL: debe usar HTTPS')
if (process.env.VITE_APP_URL && !process.env.VITE_APP_URL.startsWith('https://')) failures.push('VITE_APP_URL: debe usar HTTPS')

const requiredFiles = [
  'dist/index.html', 'dist/sw.js', 'public/manifest.json', 'public/.htaccess',
  'capacitor.config.json', 'ios/App/App.xcodeproj/project.pbxproj',
  'android/app/build.gradle', 'supabase/functions/delete-account/index.ts',
]
for (const file of requiredFiles) {
  try { await access(new URL(`../${file}`, import.meta.url)) } catch { failures.push(`${file}: archivo requerido ausente`) }
}

const metadata = await readFile(new URL('../docs/app-stores/metadata-es-MX.md', import.meta.url), 'utf8')
if (/\[(?:POR DEFINIR|COMPLETAR|URL|NOMBRE|CORREO)[^\]]*\]/i.test(metadata)) failures.push('metadata de tiendas: quedan placeholders humanos')

if (failures.length) {
  console.error('RELEASE GATE: NO-GO')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exit(1)
}
console.log('RELEASE GATE: GO técnico; procede a firma, builds internos y revisión humana.')
