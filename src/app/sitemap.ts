import type { MetadataRoute } from 'next'

import { archives, parseBlogDate, posts } from '@/content/blog/publication'
import { countryPages } from '@/content/world-journey'
import { siteConfig } from '@/lib/seo'

const ninetyDays = 90 * 24 * 60 * 60 * 1000

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const page = (
    path: string,
    changeFrequency: 'weekly' | 'monthly',
    priority: number,
    lastModified = now,
  ) => ({
    url: `${siteConfig.url}${path}`,
    lastModified,
    changeFrequency,
    priority,
  })
  const dated = (path: string, date: string, recent: number, older: number) => {
    const lastModified = parseBlogDate(date)
    const isRecent = now.getTime() - lastModified.getTime() < ninetyDays
    return page(
      path,
      isRecent ? 'weekly' : 'monthly',
      isRecent ? recent : older,
      lastModified,
    )
  }

  return [
    page('', 'weekly', 1.0),
    page('/blog', 'weekly', 0.9),
    page('/world', 'weekly', 0.9),
    page('/vlogs', 'weekly', 0.8),
    page('/packing-checklist', 'monthly', 0.7),
    ...countryPages.map((country) =>
      page(`/countries/${country.slug}`, 'monthly', 0.7),
    ),
    ...archives.map((archive) => dated(archive.url, archive.date, 0.8, 0.6)),
    ...posts.map((post) => dated(post.url, post.date, 0.9, 0.7)),
  ]
}
