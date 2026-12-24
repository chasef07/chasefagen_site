import type { NextConfig } from 'next'
import { posts } from './src/content/blog/publication'
import { FULL_SIZE, SMALL_WIDTH } from './src/lib/images'

const immutable = 'public, max-age=31536000, immutable'

const nextConfig: NextConfig = {
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    deviceSizes: [SMALL_WIDTH, FULL_SIZE],
    imageSizes: [],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      // The home page took over the world page and the list of countries.
      { source: '/world', destination: '/', permanent: true },
      {
        source: '/countries',
        destination: '/#countries-heading',
        permanent: true,
      },
      ...posts.map((post) => ({
        source: `/blog/${post.year}/${post.slug}`,
        destination: post.url,
        permanent: true,
      })),
    ]
  },
  async headers() {
    return [
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: immutable }],
      },
      {
        source: '/data/:path*',
        headers: [{ key: 'Cache-Control', value: immutable }],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(), microphone=(), camera=()',
          },
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
        ],
      },
      {
        source: '/icon.svg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=3600, stale-while-revalidate=86400',
          },
        ],
      },
    ]
  },
}

export default nextConfig
