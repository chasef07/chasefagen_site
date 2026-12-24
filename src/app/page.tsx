import Link from 'next/link'

import { preloadLand } from '@/components/globe/land'
import { CountryWall } from '@/components/home/CountryWall'
import { FollowTheStory } from '@/components/home/FollowTheStory'
import { ThenAndNow } from '@/components/home/ThenAndNow'
import { EntryList } from '@/components/journal/EntryList'
import { EchoList } from '@/components/journal/MarginNotes'
import { posts } from '@/content/blog/publication'
import { findClosestEntriesByYear } from '@/lib/journal'
import { story } from '@/lib/story'

// "Around this date" depends on today, so refresh the page every hour.
export const revalidate = 3600

export default function Page() {
  preloadLand()
  const echoes = findClosestEntriesByYear(new Date(), posts).filter(
    ({ post, offsetDays }) => post !== posts[0] && Math.abs(offsetDays) <= 30,
  )

  return (
    <main>
      <div className="bg-sea">
        <h1 className="page-width pt-3 text-lg leading-snug font-semibold text-balance">
          A travel journal: {posts.length} entries from {story.countries.length}{' '}
          countries
        </h1>
        <FollowTheStory
          moments={story.moments}
          stops={story.stops}
          countries={story.countries}
          entryCount={posts.length}
        />
      </div>
      <ThenAndNow themes={story.themes} />
      <CountryWall
        countries={story.countries}
        initialCode={story.stops.at(-1)?.code}
      />

      <div>
        <div className="page-width flex flex-wrap gap-x-16 gap-y-12">
          <section
            aria-labelledby="newest-heading"
            className="flex min-w-0 flex-[999_1_34rem] flex-col gap-5"
          >
            <h2
              id="newest-heading"
              className="font-display text-3xl font-semibold"
            >
              Newest entries
            </h2>
            <EntryList posts={posts.slice(0, 6)} />
            <Link href="/blog" className="text-link">
              All {posts.length} entries
            </Link>
          </section>
          {echoes.length > 0 && (
            <section
              aria-labelledby="echoes-heading"
              className="flex min-w-0 flex-[1_1_16rem] flex-col gap-5"
            >
              <h2
                id="echoes-heading"
                className="font-display text-3xl font-semibold"
              >
                Around this date
              </h2>
              <EchoList echoes={echoes} />
            </section>
          )}
        </div>
      </div>
    </main>
  )
}
