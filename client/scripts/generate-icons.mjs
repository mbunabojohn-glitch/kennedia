// Extracts the Fluent Emoji Flat icons used across the site into plain SVG
// files under public/icons, so the app ships them as static assets instead of
// depending on the icon package at runtime.
//
// Regenerate with: npm run icons
import { mkdir, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const iconSet = require('@iconify-json/fluent-emoji-flat/icons.json')

// The icon slugs to export. File names match the slugs exactly so a category
// can be mapped straight to its icon (see src/lib/categoryIcons.js).
const ICON_NAMES = [
  'desktop-computer',
  'bank',
  'hospital',
  'chart-increasing',
  'fuel-pump',
  'busts-in-silhouette',
  'building-construction',
  'graduation-cap',
  'shopping-bags',
  'hotel',
  'page-facing-up',
  'magnifying-glass-tilted-left',
  'briefcase',
  'shield',
  'high-voltage',
]

const here = dirname(fileURLToPath(import.meta.url))
const outputDir = resolve(here, '../public/icons')

await mkdir(outputDir, { recursive: true })

let failures = 0

for (const name of ICON_NAMES) {
  const icon = iconSet.icons[name]
  if (!icon) {
    console.error(`Icon "${name}" was not found in @iconify-json/fluent-emoji-flat`)
    failures += 1
    continue
  }

  const width = icon.width ?? iconSet.width ?? 32
  const height = icon.height ?? iconSet.height ?? 32
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `width="${width}" height="${height}" role="img">${icon.body}</svg>\n`

  await writeFile(resolve(outputDir, `${name}.svg`), svg, 'utf8')
  console.log(`wrote ${name}.svg`)
}

if (failures > 0) {
  process.exitCode = 1
}
