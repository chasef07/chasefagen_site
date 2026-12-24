import sizes from '@/content/photo-sizes.json'

/** Width and height in pixels, as recorded by `bun run photos`. */
export function photoSize(src: string): [width: number, height: number] {
  const size = (sizes as Record<string, number[]>)[src]
  if (!size) throw new Error(`${src} has no size. Add it with bun run photos.`)
  return [size[0], size[1]]
}
