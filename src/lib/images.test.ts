import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { Glob } from 'bun'

import { archives, posts } from '@/content/blog/publication'
import { foodData } from '@/content/food-data'
import { countryPages } from '@/content/world-journey'
import imageLoader from './image-loader'

const publicDir = join(process.cwd(), 'public')

const photos = new Set([
  ...posts.flatMap((post) => post.images.map((image) => image.src)),
  ...archives.map((archive) => archive.image),
  ...Object.values(foodData).flatMap((dishes) =>
    dishes.map((dish) => dish.image),
  ),
])

describe('photos', () => {
  test('serves the small copy up to 800 pixels and the full photo above', () => {
    const src = '/assets/images/misc/photo.webp'
    expect(imageLoader({ src, width: 800 })).toBe(
      '/assets/images/misc/photo-800.webp',
    )
    expect(imageLoader({ src, width: 1600 })).toBe(src)
  })

  test('has both WebP sizes of every photo, made by `bun run photos`', () => {
    // Compare against listed names because macOS ignores case and Vercel does not.
    const files = new Set(
      [...new Glob('assets/**/*.webp').scanSync(publicDir)].map(
        (file) => `/${file}`,
      ),
    )
    const problems = [...photos].flatMap((src) =>
      [800, 1600]
        .map((width) => imageLoader({ src, width }))
        .filter(
          (path) =>
            !files.has(path) ||
            readFileSync(join(publicDir, path)).toString('latin1', 8, 12) !==
              'WEBP',
        ),
    )

    expect(problems).toEqual([])
  })

  test('places every food collection on an existing country page', () => {
    const countryNames = new Set(countryPages.map((country) => country.name))

    expect(
      Object.keys(foodData).filter((country) => !countryNames.has(country)),
    ).toEqual([])
  })
})
