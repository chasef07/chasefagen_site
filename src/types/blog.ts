import type { CountryName } from '../lib/countries'

export interface BlogPost {
  id: string
  title: string
  date: string
  location: string
  country: CountryName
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
  imagePosition?: string
}
