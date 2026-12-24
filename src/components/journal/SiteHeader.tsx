import Link from 'next/link'

import { SiteNav } from '@/components/journal/SiteNav'

export function SiteHeader() {
  return (
    // Overlaps the blue below by a pixel so no line shows when the page is zoomed.
    <header className="-mb-px bg-sea pb-px">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-6 pt-3">
        <Link href="/" className="font-display text-2xl font-semibold">
          Chase Fagen
        </Link>
        <SiteNav />
      </div>
    </header>
  )
}
