import type { Metadata } from 'next'

import type { PublishedPost } from '@/content/blog/publication'
import { parseBlogDate } from '@/content/blog/publication'

export const siteConfig = {
  name: 'Chase Fagen Blog',
  description: 'Travel stories and notes from Chase Fagen.',
  url: 'https://chasefagen.com',
  socialImage: '/opengraph-image',
  author: {
    name: 'Chase Fagen',
    email: 'fagenchase@gmail.com',
    twitter: '@chasef07',
    instagram: '@chasef07',
  },
  keywords: [
    'travel journal',
    'travel stories',
    'authentic travel stories',
    'travel photography',
  ],
} as const

export function generatePageMetadata({
  title,
  description,
  path = '',
  type = 'website',
  publishedTime,
  modifiedTime,
  keywords = [],
}: {
  title: string
  description: string
  path?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  keywords?: string[]
}): Metadata {
  const url = `${siteConfig.url}${path}`
  const fullTitle = title.includes(siteConfig.name)
    ? title
    : `${title} | ${siteConfig.name}`

  const socialImage = `${siteConfig.url}${siteConfig.socialImage}`

  return {
    title: fullTitle,
    description,
    keywords: [...siteConfig.keywords, ...keywords].join(', '),
    authors: [{ name: siteConfig.author.name, url: siteConfig.url }],
    creator: siteConfig.author.name,
    publisher: siteConfig.author.name,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(siteConfig.url),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: siteConfig.name,
      description: siteConfig.description,
      url,
      siteName: siteConfig.name,
      images: [
        {
          url: socialImage,
          width: 1200,
          height: 630,
          alt: siteConfig.name,
        },
      ],
      locale: 'en_US',
      type,
      ...(type === 'article' &&
        publishedTime && {
          publishedTime,
          modifiedTime: modifiedTime || publishedTime,
          authors: [siteConfig.author.name],
          section: 'Travel',
          tags: keywords,
        }),
    },
    twitter: {
      card: 'summary_large_image',
      title: siteConfig.name,
      description: siteConfig.description,
      images: [socialImage],
      creator: siteConfig.author.twitter,
      site: siteConfig.author.twitter,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  }
}

export function generatePostMetadata(post: PublishedPost): Metadata {
  return generatePageMetadata({
    title: post.title,
    description: post.excerpt,
    path: post.url,
    type: 'article',
    publishedTime: parseBlogDate(post.date).toISOString(),
    modifiedTime: parseBlogDate(post.date).toISOString(),
    keywords: [
      `${post.location} travel`,
      ...(post.country ? [`${post.country} travel journal`] : []),
      'solo travel stories',
      'travel photography',
    ],
  })
}

const sameAs = [
  `https://twitter.com/${siteConfig.author.twitter.replace('@', '')}`,
  `https://instagram.com/${siteConfig.author.instagram.replace('@', '')}`,
]

export function generateArticleJsonLd(post: PublishedPost): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.images.map((image) =>
      image.src.startsWith('http')
        ? image.src
        : `${siteConfig.url}${image.src}`,
    ),
    author: {
      '@type': 'Person',
      name: siteConfig.author.name,
      url: siteConfig.url,
      sameAs,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}/logo.png`,
      },
    },
    datePublished: parseBlogDate(post.date).toISOString(),
    dateModified: parseBlogDate(post.date).toISOString(),
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteConfig.url}${post.url}`,
    },
    articleSection: 'Travel',
    keywords: [
      'travel',
      post.location,
      `${post.location} travel`,
      'travel blog',
    ],
    locationCreated: {
      '@type': 'Place',
      name: post.location,
    },
    timeRequired: `PT${post.readingTime}M`,
  }
}

export function generateWebsiteJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    author: {
      '@type': 'Person',
      name: siteConfig.author.name,
      url: siteConfig.url,
    },
    sameAs,
  }
}

export function generateBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>,
): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
