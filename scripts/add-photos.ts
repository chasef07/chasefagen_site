import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, extname, join } from 'node:path'

import sharp from 'sharp'

import { FULL_SIZE, SMALL_WIDTH, smallPhotoSrc } from '../src/lib/images'

const publicDir = join(import.meta.dir, '..', 'public')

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

/** Writes both sizes. Sharp drops metadata, including GPS coordinates. */
export async function writePhoto(source: string, src: string) {
  const photo = sharp(readPhoto(source)).rotate()

  for (const [path, size] of [
    [src, { width: FULL_SIZE, height: FULL_SIZE, fit: 'inside' }],
    [smallPhotoSrc(src), { width: SMALL_WIDTH }],
  ] as const) {
    await photo
      .clone()
      .resize({ ...size, withoutEnlargement: true })
      .webp({ quality: 75 })
      .toFile(join(publicDir, path))
  }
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
    await writePhoto(source.replace(/^~(?=\/)/, homedir()), src)
    console.log(src)
  }
}
