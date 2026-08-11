import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.dirname(fileURLToPath(import.meta.url))
const iconDir = path.join(root, 'public', 'icons')
const splashDir = path.join(root, 'public', 'splash')
const resourcesDir = path.join(root, 'resources')
const storeDir = path.join(root, 'store-assets')
const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512, 1024]
const splashSizes = [
  [1290, 2796],
  [1179, 2556],
  [1170, 2532],
  [1125, 2436],
]

const iconSvg = ({ maskable = false } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#00873D"/>
      <stop offset="1" stop-color="#5DB827"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" rx="${maskable ? 0 : 220}" fill="#0A1628"/>
  <rect x="${maskable ? 190 : 122}" y="${maskable ? 190 : 122}" width="${maskable ? 644 : 780}" height="${maskable ? 644 : 780}" rx="${maskable ? 160 : 190}" fill="url(#g)"/>
  <text x="512" y="690" text-anchor="middle" font-family="Georgia,serif" font-size="470" font-weight="700" fill="#fff">C</text>
  <circle cx="${maskable ? 700 : 760}" cy="${maskable ? 330 : 280}" r="48" fill="#D4F04A"/>
</svg>`

const splashSvg = (width, height) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#071220"/><stop offset="1" stop-color="#0D2210"/></linearGradient></defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect x="${width / 2 - 150}" y="${height / 2 - 210}" width="300" height="300" rx="72" fill="#00873D"/>
  <text x="${width / 2}" y="${height / 2 + 20}" text-anchor="middle" font-family="Georgia,serif" font-size="190" font-weight="700" fill="#fff">C</text>
  <circle cx="${width / 2 + 95}" cy="${height / 2 - 120}" r="20" fill="#D4F04A"/>
  <text x="${width / 2}" y="${height / 2 + 190}" text-anchor="middle" font-family="Arial,sans-serif" font-size="70" font-weight="700" fill="#fff">Cancha<tspan fill="#5DB827">.</tspan></text>
  <text x="${width / 2}" y="${height / 2 + 270}" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" fill="#A9B7AE">Pádel Acapulco</text>
</svg>`

const featureGraphicSvg = () => `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#071220"/><stop offset="1" stop-color="#154D2D"/></linearGradient></defs>
  <rect width="1024" height="500" fill="url(#bg)"/>
  <circle cx="890" cy="90" r="210" fill="#5DB827" opacity=".12"/>
  <rect x="82" y="108" width="132" height="132" rx="32" fill="#00873D"/>
  <text x="148" y="204" text-anchor="middle" font-family="Georgia,serif" font-size="92" font-weight="700" fill="#fff">C</text>
  <circle cx="188" cy="142" r="10" fill="#D4F04A"/>
  <text x="252" y="177" font-family="Arial,sans-serif" font-size="66" font-weight="700" fill="#fff">Cancha<tspan fill="#7DCB5A">.</tspan></text>
  <text x="85" y="310" font-family="Georgia,serif" font-size="54" fill="#fff">Pádel y comunidad local</text>
  <text x="88" y="367" font-family="Arial,sans-serif" font-size="28" fill="#C7D3CC">Acapulco, México</text>
</svg>`

async function generate() {
  await Promise.all([iconDir, splashDir, resourcesDir, storeDir].map(dir => fs.mkdir(dir, { recursive: true })))

  for (const size of sizes) {
    await sharp(Buffer.from(iconSvg())).resize(size, size).png().toFile(path.join(iconDir, `icon-${size}.png`))
  }

  for (const size of [192, 512]) {
    await sharp(Buffer.from(iconSvg({ maskable: true }))).resize(size, size).png().toFile(path.join(iconDir, `icon-${size}-maskable.png`))
  }

  for (const [width, height] of splashSizes) {
    await sharp(Buffer.from(splashSvg(width, height))).png().toFile(path.join(splashDir, `splash-${width}x${height}.png`))
  }

  await sharp(Buffer.from(iconSvg())).removeAlpha().png().toFile(path.join(resourcesDir, 'icon.png'))
  await sharp(Buffer.from(splashSvg(2732, 2732))).removeAlpha().png().toFile(path.join(resourcesDir, 'splash.png'))
  await sharp(Buffer.from(splashSvg(1200, 630))).png().toFile(path.join(root, 'public', 'og-cover.png'))
  await sharp(Buffer.from(iconSvg())).resize(512, 512).removeAlpha().png().toFile(path.join(storeDir, 'google-play-icon-512.png'))
  await sharp(Buffer.from(iconSvg())).resize(1024, 1024).removeAlpha().png().toFile(path.join(storeDir, 'app-store-icon-1024.png'))
  await sharp(Buffer.from(featureGraphicSvg())).png().toFile(path.join(storeDir, 'google-play-feature-1024x500.png'))

  console.log(`Generated ${sizes.length + 2} icons, ${splashSizes.length} launch screens, native resources and store artwork.`)
}

generate().catch(error => {
  console.error(error)
  process.exitCode = 1
})
