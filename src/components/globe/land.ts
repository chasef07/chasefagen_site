import { preload } from 'react-dom'

/** The country outlines, made by `scripts/build-land.ts`. */
export const LAND_URL = '/data/land.json'

/** Starts the download with the page, for a globe that shows straight away. */
export function preloadLand() {
  preload(LAND_URL, {
    as: 'fetch',
    crossOrigin: 'anonymous',
    fetchPriority: 'low',
  })
}
