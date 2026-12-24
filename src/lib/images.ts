export const SMALL_WIDTH = 800
export const FULL_SIZE = 1600

/** Photos are stored up to FULL_SIZE, with a small copy beside each one. */
export function smallPhotoSrc(src: string) {
  return src.replace(/\.webp$/, `-${SMALL_WIDTH}.webp`)
}
