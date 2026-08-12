// Genera todos los iconos, splash y assets de tienda a partir de un único
// archivo maestro: resources/acancha-logo-master.png (arte vectorizado exportado
// con fondo transparente). No hay arte duplicado a mano en el repositorio.
//
//   npm run icons
//
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.dirname(fileURLToPath(import.meta.url))
const master = path.join(root, 'resources', 'acancha-logo-master.png')
const iconDir = path.join(root, 'public', 'icons')
const splashDir = path.join(root, 'public', 'splash')
const resourcesDir = path.join(root, 'resources')
const storeDir = path.join(root, 'store-assets')
const androidRes = path.join(root, 'android', 'app', 'src', 'main', 'res')
const iosAssets = path.join(root, 'ios', 'App', 'App', 'Assets.xcassets')

// `npx cap sync` copia dist/ dentro de los proyectos nativos, pero NO regenera el
// icono de la app ni el splash nativo: viven en android/.../res y en el catálogo de
// assets de iOS. Si no se generan aquí, la app se instala con la identidad anterior.
const ANDROID_LAUNCHER = { ldpi: 36, mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 }
const ANDROID_ADAPTIVE = { ldpi: 81, mdpi: 108, hdpi: 162, xhdpi: 216, xxhdpi: 324, xxxhdpi: 432 }
const ANDROID_SPLASH = {
  ldpi: [320, 240], mdpi: [480, 320], hdpi: [800, 480],
  xhdpi: [1280, 720], xxhdpi: [1600, 960], xxxhdpi: [1920, 1280],
}

// Paleta de marca tomada del logotipo original.
const BRAND_DARK = '#0D3221'
const BRAND_INK = { r: 1, g: 48, b: 30 }
const WHITE = { r: 255, g: 255, b: 255 }
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 }

const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512, 1024]
const splashSizes = [
  [1290, 2796],
  [1179, 2556],
  [1170, 2532],
  [1125, 2436],
]

/** Recorta la caja delimitada por los píxeles opacos dentro de un rango vertical. */
async function crop(buffer, { top, bottom }) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  let minX = info.width, maxX = -1, minY = info.height, maxY = -1
  for (let y = top; y <= Math.min(bottom, info.height - 1); y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      if (data[(y * info.width + x) * 4 + 3] > 60) {
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }
  if (maxX < 0) throw new Error('El archivo maestro no tiene contenido en el rango solicitado.')
  return sharp(buffer)
    .extract({ left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 })
    .png()
    .toBuffer()
}

/** Detecta las bandas horizontales del logotipo (símbolo, wordmark, bajada). */
async function bands(buffer) {
  const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const found = []
  let start = null
  for (let y = 0; y < info.height; y += 1) {
    let filled = false
    for (let x = 0; x < info.width && !filled; x += 1) {
      if (data[(y * info.width + x) * 4 + 3] > 60) filled = true
    }
    if (filled && start === null) start = y
    if (!filled && start !== null) { found.push([start, y - 1]); start = null }
  }
  if (start !== null) found.push([start, info.height - 1])
  if (found.length < 2) throw new Error('No se pudieron separar símbolo y wordmark del archivo maestro.')
  return found
}

/** Reemplaza la tinta del logotipo por blanco conservando el canal alfa. */
async function toWhite(buffer) {
  const image = sharp(buffer).ensureAlpha()
  const alpha = await image.clone().extractChannel('alpha').toBuffer()
  const { width, height } = await sharp(buffer).metadata()
  return sharp({ create: { width, height, channels: 3, background: WHITE } })
    .joinChannel(alpha)
    .png()
    .toBuffer()
}

/** Lienzo cuadrado de marca con el arte centrado ocupando `ratio` del lado. */
async function square(art, size, ratio, { rounded = false } = {}) {
  const inner = Math.round(size * ratio)
  const resized = await sharp(art).resize(inner, inner, { fit: 'inside' }).toBuffer()
  const meta = await sharp(resized).metadata()
  const canvas = sharp({ create: { width: size, height: size, channels: 4, background: BRAND_DARK } })
    .composite([{
      input: resized,
      left: Math.round((size - meta.width) / 2),
      top: Math.round((size - meta.height) / 2),
    }])
  if (!rounded) return canvas.png().toBuffer()
  const radius = Math.round(size * 0.215)
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}" fill="#fff"/></svg>`,
  )
  return sharp(await canvas.png().toBuffer())
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer()
}

/** Lienzo rectangular de marca con el lockup centrado. */
async function banner(art, width, height, ratio = 0.56) {
  const resized = await sharp(art).resize(Math.round(width * ratio), null, { fit: 'inside' }).toBuffer()
  const meta = await sharp(resized).metadata()
  return sharp({ create: { width, height, channels: 4, background: BRAND_DARK } })
    .composite([{
      input: resized,
      left: Math.round((width - meta.width) / 2),
      top: Math.round((height - meta.height) / 2),
    }])
    .png()
    .toBuffer()
}

/** Iconos y splash del proyecto Android, incluido el adaptive icon. */
async function writeAndroid(symbol, lockup) {
  try { await fs.access(androidRes) } catch { return console.warn('android/: proyecto ausente, se omite') }

  for (const [density, size] of Object.entries(ANDROID_LAUNCHER)) {
    const dir = path.join(androidRes, `mipmap-${density}`)
    await fs.mkdir(dir, { recursive: true })
    // Iconos heredados para API < 26.
    await fs.writeFile(path.join(dir, 'ic_launcher.png'), await square(symbol, size, 0.62, { rounded: true }))
    const circle = Buffer.from(
      `<svg width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`,
    )
    await fs.writeFile(path.join(dir, 'ic_launcher_round.png'), await sharp(await square(symbol, size, 0.58))
      .composite([{ input: circle, blend: 'dest-in' }]).png().toBuffer())

    // Capas del adaptive icon (API 26+): el sistema recorta con la máscara del
    // fabricante, así que el símbolo se queda dentro de la zona segura del 66 %.
    const adaptive = ANDROID_ADAPTIVE[density]
    const foreground = await sharp(symbol).resize(Math.round(adaptive * 0.52), Math.round(adaptive * 0.52), { fit: 'inside' }).toBuffer()
    const fgMeta = await sharp(foreground).metadata()
    await fs.writeFile(path.join(dir, 'ic_launcher_foreground.png'), await sharp({
      create: { width: adaptive, height: adaptive, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
    }).composite([{
      input: foreground,
      left: Math.round((adaptive - fgMeta.width) / 2),
      top: Math.round((adaptive - fgMeta.height) / 2),
    }]).png().toBuffer())
    await fs.writeFile(path.join(dir, 'ic_launcher_background.png'), await sharp({
      create: { width: adaptive, height: adaptive, channels: 4, background: BRAND_DARK },
    }).png().toBuffer())
  }

  // El fondo debe sangrar hasta el borde; con un inset quedaría un halo transparente.
  const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`
  const anydpi = path.join(androidRes, 'mipmap-anydpi-v26')
  await fs.mkdir(anydpi, { recursive: true })
  await fs.writeFile(path.join(anydpi, 'ic_launcher.xml'), adaptiveXml)
  await fs.writeFile(path.join(anydpi, 'ic_launcher_round.xml'), adaptiveXml)
  await fs.writeFile(path.join(androidRes, 'values', 'ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${BRAND_DARK}</color>\n</resources>\n`)

  // Splash nativo: retrato y paisaje, modo claro y oscuro (la marca es la misma).
  for (const [density, [landW, landH]] of Object.entries(ANDROID_SPLASH)) {
    const land = await banner(lockup, landW, landH, 0.42)
    const port = await banner(lockup, landH, landW, 0.66)
    for (const suffix of ['', '-night']) {
      for (const [orientation, buffer] of [['land', land], ['port', port]]) {
        const dir = path.join(androidRes, `drawable-${orientation}${suffix}-${density}`)
        await fs.mkdir(dir, { recursive: true })
        await fs.writeFile(path.join(dir, 'splash.png'), buffer)
      }
    }
  }
  for (const dir of ['drawable', 'drawable-night']) {
    const target = path.join(androidRes, dir)
    await fs.mkdir(target, { recursive: true })
    await fs.writeFile(path.join(target, 'splash.png'), await banner(lockup, 320, 240, 0.42))
  }
}

/** Icono y splash del proyecto iOS. */
async function writeIos(symbol, lockup) {
  try { await fs.access(iosAssets) } catch { return console.warn('ios/: proyecto ausente, se omite') }

  // App Store rechaza iconos con canal alfa: se aplana sobre el color de marca.
  const appIcon = path.join(iosAssets, 'AppIcon.appiconset')
  await fs.mkdir(appIcon, { recursive: true })
  await fs.writeFile(path.join(appIcon, 'AppIcon-512@2x.png'),
    await sharp(await square(symbol, 1024, 0.62)).flatten({ background: BRAND_DARK }).png().toBuffer())

  const splashSet = path.join(iosAssets, 'Splash.imageset')
  await fs.mkdir(splashSet, { recursive: true })
  const universal = await banner(lockup, 2732, 2732, 0.42)
  const existing = await fs.readdir(splashSet)
  for (const file of existing.filter((name) => name.endsWith('.png'))) {
    await fs.writeFile(path.join(splashSet, file), universal)
  }
}

async function main() {
  await fs.access(master).catch(() => {
    throw new Error(`Falta el archivo maestro del logotipo en ${master}`)
  })
  for (const dir of [iconDir, splashDir, resourcesDir, storeDir]) {
    await fs.mkdir(dir, { recursive: true })
  }

  const source = await fs.readFile(master)
  const [symbolBand, wordmarkBand] = await bands(source)
  const lastBand = (await bands(source)).at(-1)

  const symbol = await toWhite(await crop(source, { top: symbolBand[0], bottom: symbolBand[1] }))
  const lockup = await toWhite(await crop(source, { top: symbolBand[0], bottom: lastBand[1] }))
  const wordmark = await toWhite(await crop(source, { top: wordmarkBand[0], bottom: lastBand[1] }))

  // ── Iconos PWA / web ──────────────────────────────────────────────────────
  for (const size of sizes) {
    await fs.writeFile(path.join(iconDir, `icon-${size}.png`), await square(symbol, size, 0.62, { rounded: true }))
  }
  // Maskable: el arte vive dentro del círculo seguro (80 % del lado) y el fondo sangra.
  for (const size of [192, 512]) {
    await fs.writeFile(path.join(iconDir, `icon-${size}-maskable.png`), await square(symbol, size, 0.48))
  }
  // Símbolo suelto, blanco sobre transparente, para pintarlo sobre un fondo que
  // ya pone la interfaz (la insignia del navbar y la del banner de instalación).
  // Sin él habría que redibujar el símbolo a mano en JSX, y una copia dibujada a
  // ojo se desvía del maestro: pierde la proporción trapezoidal y afina la red.
  await fs.writeFile(path.join(iconDir, 'acancha-symbol.png'),
    await sharp(symbol).resize(256, 256, { fit: 'contain', background: TRANSPARENT }).png().toBuffer())

  // ── Splash screens ────────────────────────────────────────────────────────
  for (const [width, height] of splashSizes) {
    const art = await sharp(lockup).resize(Math.round(width * 0.56), null, { fit: 'inside' }).toBuffer()
    const meta = await sharp(art).metadata()
    const buffer = await sharp({ create: { width, height, channels: 4, background: BRAND_DARK } })
      .composite([{ input: art, left: Math.round((width - meta.width) / 2), top: Math.round((height - meta.height) / 2) }])
      .png()
      .toBuffer()
    await fs.writeFile(path.join(splashDir, `splash-${width}x${height}.png`), buffer)
  }

  // ── Recursos Capacitor ────────────────────────────────────────────────────
  await fs.writeFile(path.join(resourcesDir, 'icon.png'), await square(symbol, 1024, 0.62))
  const splashArt = await sharp(lockup).resize(1400, null, { fit: 'inside' }).toBuffer()
  const splashMeta = await sharp(splashArt).metadata()
  await fs.writeFile(path.join(resourcesDir, 'splash.png'), await sharp({
    create: { width: 2732, height: 2732, channels: 4, background: BRAND_DARK },
  }).composite([{
    input: splashArt,
    left: Math.round((2732 - splashMeta.width) / 2),
    top: Math.round((2732 - splashMeta.height) / 2),
  }]).png().toBuffer())

  // ── Assets de tienda ──────────────────────────────────────────────────────
  // App Store exige 1024×1024 opaco y sin esquinas redondeadas propias.
  await fs.writeFile(path.join(storeDir, 'app-store-icon-1024.png'),
    await sharp(await square(symbol, 1024, 0.62)).flatten({ background: BRAND_DARK }).png().toBuffer())
  await fs.writeFile(path.join(storeDir, 'google-play-icon-512.png'), await square(symbol, 512, 0.62))

  const featureArt = await sharp(lockup).resize(null, 340, { fit: 'inside' }).toBuffer()
  const featureMeta = await sharp(featureArt).metadata()
  await fs.writeFile(path.join(storeDir, 'google-play-feature-1024x500.png'), await sharp({
    create: { width: 1024, height: 500, channels: 4, background: BRAND_DARK },
  }).composite([{
    input: featureArt,
    left: Math.round((1024 - featureMeta.width) / 2),
    top: Math.round((500 - featureMeta.height) / 2),
  }]).flatten({ background: BRAND_DARK }).png().toBuffer())

  // ── Open Graph ────────────────────────────────────────────────────────────
  const ogArt = await sharp(lockup).resize(null, 420, { fit: 'inside' }).toBuffer()
  const ogMeta = await sharp(ogArt).metadata()
  await fs.writeFile(path.join(root, 'public', 'og-cover.png'), await sharp({
    create: { width: 1200, height: 630, channels: 4, background: BRAND_DARK },
  }).composite([{
    input: ogArt,
    left: Math.round((1200 - ogMeta.width) / 2),
    top: Math.round((630 - ogMeta.height) / 2),
  }]).flatten({ background: BRAND_DARK }).png().toBuffer())

  // ── Wordmark suelto para documentación y tiendas ──────────────────────────
  await fs.writeFile(path.join(storeDir, 'acancha-wordmark.png'), wordmark)

  await writeAndroid(symbol, lockup)
  await writeIos(symbol, lockup)

  console.log(`Assets de marca generados desde ${path.relative(root, master)} (tinta original ${JSON.stringify(BRAND_INK)}).`)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
