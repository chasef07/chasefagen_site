import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeader } from '@/components/journal/PageHeader'

export const metadata: Metadata = {
  title: 'Page not found | Chase Fagen',
  description: 'The page you requested could not be found.',
  robots: { index: false, follow: false },
}

// Next sends this page along with every other one, so it has no globe.
export default function NotFound() {
  return (
    <main>
      <PageHeader
        title="Page not found"
        lede="This page has wandered off the map. Let's get you back on track."
      />
      <div className="page-width flex gap-x-8 pt-10">
        <Link href="/" className="text-link">
          Go to the home page
        </Link>
        <Link href="/blog" className="text-link">
          See every entry
        </Link>
      </div>
    </main>
  )
}
