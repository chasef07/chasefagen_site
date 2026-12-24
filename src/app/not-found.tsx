import type { Metadata } from 'next'
import Link from 'next/link'

import { PageHeader } from '@/components/journal/PageHeader'

export const metadata: Metadata = {
  title: 'Page not found | Chase Fagen',
  description: 'The page you requested could not be found.',
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <main>
      <PageHeader
        title="Page not found"
        lede="This page has wandered off the map. Let's get you back on track."
      />
      <div className="page-width pt-10">
        <Link href="/" className="text-link">
          Go to the home page
        </Link>
      </div>
    </main>
  )
}
