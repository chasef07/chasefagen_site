import type { CountryName } from '../lib/countries'

export interface BlogPost {
  id: string
  title: string
  date: string
  location: string
  country: CountryName
  /** Other countries this entry tells about, in the order visited before it. */
  alsoVisited?: { country: CountryName; location: string }[]
  content: string
  images: BlogImage[]
  excerpt: string
  slug: string
  year: string
}

export interface BlogImage {
  src: string
  alt: string
  caption?: string
  /** Which part to keep where the photo is cropped, as a CSS position. */
  imagePosition?: string
}
