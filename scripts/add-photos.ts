import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'

import { format } from 'prettier'
import sharp, { type ResizeOptions } from 'sharp'

import { FULL_SIZE, photoFile, SMALL_WIDTHS } from '../src/lib/images'

const publicDir = join(import.meta.dir, '..', 'public')
const sizesFile = join(import.meta.dir, '../src/content/photo-sizes.json')

// Sharp's prebuilt binaries cannot decode iPhone HEIC files, which also turn
// up under .jpg names. macOS can, so let sips hand Sharp a lossless copy.
function readPhoto(source: string): Buffer {
  const photo = readFileSync(source)
  const isHeif = photo.subarray(4, 8).toString('latin1') === 'ftyp'
  const isAvif = photo.subarray(8, 12).toString('latin1') === 'avif'
  if (!isHeif || isAvif) return photo

  const workDir = mkdtempSync(join(tmpdir(), 'add-photos-'))
  try {
    const converted = join(workDir, 'photo.png')
    execFileSync('sips', ['-s', 'format', 'png', source, '--out', converted], {
      stdio: 'ignore',
    })
    return readFileSync(converted)
  } finally {
    rmSync(workDir, { recursive: true })
  }
}

/**
 * Writes every size and returns the shape of the large one. Sharp drops
 * metadata, including GPS coordinates.
 */
export async function writePhoto(source: string, src: string) {
  const photo = sharp(readPhoto(source)).rotate()

  const write = (path: string, size: ResizeOptions) =>
    photo
      .clone()
      .resize({ ...size, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toFile(join(publicDir, path))

  for (const width of SMALL_WIDTHS)
    await write(photoFile(src, width), { width })
  const { width, height } = await write(src, {
    width: FULL_SIZE,
    height: FULL_SIZE,
    fit: 'inside',
  })
  return [width, height]
}

/** Pages need each photo's shape before it loads. */
async function recordSize(src: string, size: number[]) {
  const sizes = { ...JSON.parse(readFileSync(sizesFile, 'utf8')), [src]: size }
  const sorted = Object.fromEntries(
    Object.entries(sizes).sort(([left], [right]) => (left < right ? -1 : 1)),
  )
  writeFileSync(
    sizesFile,
    await format(JSON.stringify(sorted, null, 2), { parser: 'json' }),
  )
}

if (import.meta.main) {
  const [folder, ...sources] = process.argv.slice(2)
  if (!folder || sources.length === 0) {
    console.error('Usage: bun run photos <folder> <photo...>')
    console.error('Example: bun run photos blog/2026/december ~/Desktop/a.heic')
    process.exit(1)
  }

  const directory = `/assets/images/${folder.replace(/^\/+|\/+$/g, '')}`
  mkdirSync(join(publicDir, directory), { recursive: true })

  for (const source of sources) {
    const name = basename(source, extname(source))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
    const src = `${directory}/${name}.webp`
    if (existsSync(join(publicDir, src))) {
      throw new Error(`${src} already exists. Rename the photo and try again.`)
    }
    const size = await writePhoto(source.replace(/^~(?=\/)/, homedir()), src)
    await recordSize(src, size)
    console.log(src)
  }
}
