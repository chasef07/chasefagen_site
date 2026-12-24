'use client'

import { photoFile } from './images'

/** Serves the copies made by `bun run photos` instead of resizing on demand. */
export default function imageLoader({
  src,
  width,
}: {
  src: string
  width: number
}) {
  return photoFile(src, width)
}
