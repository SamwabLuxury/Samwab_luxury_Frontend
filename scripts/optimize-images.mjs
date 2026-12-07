/**
 * Builds AVIF and WebP versions of every photo in public/images, next to the original:
 *   home/kelly.jpg → home/kelly-800.avif, home/kelly-800.webp, home/kelly-1600.avif, home/kelly-1600.webp
 * and the link-preview image public/images/og/samwab.jpg (1200 × 630).
 *
 * Run `npm run images` after adding or replacing a photo, and commit what it writes. Every photo
 * needs all four versions: imageAsset() (src/shared/ui/mediaAsset.ts) lists them for the browser.
 * Never enlarges a photo; skips versions that are newer than their original.
 */
import { mkdir, readdir, stat } from 'node:fs/promises'
import { dirname, extname, join, relative } from 'node:path'
import sharp from 'sharp'

const ROOT = new URL('../public/images/', import.meta.url).pathname
const WIDTHS = [800, 1600]
const FORMATS = [
  { extension: 'avif', options: { quality: 55, effort: 6 } },
  { extension: 'webp', options: { quality: 78 } },
]
const OG_SOURCE = 'home/speedy-monogram-chain.jpg'
const OG_TARGET = 'og/samwab.jpg'
const GENERATED = /-(800|1600)\.(avif|webp)$/

async function* photos(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== 'og') yield* photos(path)
    } else if (/\.(jpe?g|png)$/i.test(entry.name) && !GENERATED.test(entry.name)) {
      yield path
    }
  }
}

async function isFresh(target, source) {
  try {
    return (await stat(target)).mtimeMs >= (await stat(source)).mtimeMs
  } catch {
    return false
  }
}

let written = 0
for await (const source of photos(ROOT)) {
  const base = source.slice(0, -extname(source).length)
  for (const width of WIDTHS) {
    for (const { extension, options } of FORMATS) {
      const target = `${base}-${width}.${extension}`
      if (await isFresh(target, source)) continue
      await sharp(source)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .toFormat(extension, options)
        .toFile(target)
      written += 1
      console.log('wrote', relative(ROOT, target))
    }
  }
}

const ogTarget = join(ROOT, OG_TARGET)
if (!(await isFresh(ogTarget, join(ROOT, OG_SOURCE)))) {
  await mkdir(dirname(ogTarget), { recursive: true })
  await sharp(join(ROOT, OG_SOURCE))
    .resize(1200, 630, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(ogTarget)
  written += 1
  console.log('wrote', OG_TARGET)
}

console.log(written ? `${written} image versions written.` : 'All image versions are up to date.')
