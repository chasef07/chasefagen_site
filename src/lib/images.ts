/** Widths of the small copies kept beside each photo. */
export const SMALL_WIDTHS = [400, 800]
export const FULL_SIZE = 1600
/** Most photos are upright with the subject above the middle. */
export const DEFAULT_POSITION = '50% 25%'

/** The file to show at a width: the smallest copy that fills it, or the photo. */
export function photoFile(src: string, width: number) {
  const copy = SMALL_WIDTHS.find((small) => width <= small)
  return copy ? src.replace(/\.webp$/, `-${copy}.webp`) : src
}
