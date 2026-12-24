'use client'

import { SMALL_WIDTH, smallPhotoSrc } from './images'

/** Serves the copies made by `bun run photos` instead of resizing on demand. */
export default function imageLoader({
  src,
  width,
}: {
  src: string
  width: number
}) {
  return width <= SMALL_WIDTH ? smallPhotoSrc(src) : src
}
