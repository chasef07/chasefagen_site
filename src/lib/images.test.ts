import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { Glob } from 'bun'
import sharp from 'sharp'

import { archives, posts } from '@/content/blog/publication'
import { foodData } from '@/content/food-data'
import { countryPages } from '@/content/country-pages'
import { countryNames, getCountry } from './countries'
import imageLoader from './image-loader'
import { photoSize } from './photo-size'

const publicDir = join(process.cwd(), 'public')

const photos = new Set([
  ...posts.flatMap((post) => post.images.map((image) => image.src)),
  ...archives.map((archive) => archive.image),
  ...Object.values(foodData).flatMap((dishes) =>
    dishes.map((dish) => dish.image),
  ),
])

test('has a flag for every country', async () => {
  const css = await Bun.file('src/app/flags.css').text()
  const missing = countryNames.filter(
    (name) => !css.includes(`.fi-${getCountry(name).code.toLowerCase()} {`),
  )
  expect(missing).toEqual([])
})

describe('photos', () => {
  test('serves the smallest copy that is wide enough', () => {
    const src = '/assets/images/misc/photo.webp'
    expect(imageLoader({ src, width: 400 })).toBe(
      '/assets/images/misc/photo-400.webp',
    )
    expect(imageLoader({ src, width: 800 })).toBe(
      '/assets/images/misc/photo-800.webp',
    )
    expect(imageLoader({ src, width: 1600 })).toBe(src)
  })

  test('has every WebP size of every photo, made by `bun run photos`', () => {
    // Compare against listed names because macOS ignores case and Vercel does not.
    const files = new Set(
      [...new Glob('assets/**/*.webp').scanSync(publicDir)].map(
        (file) => `/${file}`,
      ),
    )
    const problems = [...photos].flatMap((src) =>
      [400, 800, 1600]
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

  test('knows the real shape of every entry photo', async () => {
    for (const { src } of posts.flatMap((post) => post.images)) {
      const { width, height } = await sharp(join(publicDir, src)).metadata()
      expect([src, ...photoSize(src)]).toEqual([src, width, height])
    }
  })

  test('places every food collection on an existing country page', () => {
    const pages = new Set<string>(countryPages.map(({ name }) => name))

    expect(
      Object.keys(foodData).filter((country) => !pages.has(country)),
    ).toEqual([])
  })
})
