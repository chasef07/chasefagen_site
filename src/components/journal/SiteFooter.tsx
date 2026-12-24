import Link from 'next/link'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { posts } from '@/content/blog/publication'

/** The red route line runs across every page to where the trip is now. */
export function SiteFooter() {
  const [latest] = posts
  return (
    <footer className="mt-24 bg-sea">
      <div className="page-width flex flex-col gap-8 py-10 sm:py-12">
        <div aria-hidden="true" className="flex items-center">
          <span className="h-[3px] flex-1 bg-route" />
          <CountryFlag country={latest.country} className="text-[36px]" />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-5">
          <p className="max-w-[26rem] font-display text-3xl leading-tight font-semibold">
            {posts.length} entries, written on the road since September 2024
          </p>
          <Link
            href={latest.url}
            className="group flex flex-col gap-1 sm:items-end sm:text-right"
          >
            <span>Latest entry, {latest.location}</span>
            <span className="font-display text-xl font-semibold underline underline-offset-4 group-hover:text-accent">
              {latest.title}
            </span>
          </Link>
        </div>
      </div>
    </footer>
  )
}
