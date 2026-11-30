import type { MetadataRoute } from 'next'

import { siteConfig } from '@/lib/seo'

const crawler = ['/api/', '/_next/', '/admin/']
const aiCrawler = ['/api/', '/admin/']

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [...crawler, '/*.json$', '/private/'],
      },
      { userAgent: 'Googlebot', allow: '/', disallow: crawler },
      { userAgent: 'Bingbot', allow: '/', disallow: crawler },
      {
        userAgent: ['GPTBot', 'ChatGPT-User'],
        allow: '/',
        disallow: aiCrawler,
      },
      { userAgent: 'AnthropicBot', allow: '/', disallow: aiCrawler },
      { userAgent: 'PerplexityBot', allow: '/', disallow: aiCrawler },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  }
}
