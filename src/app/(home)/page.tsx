import Link from 'next/link'

import { StoryHome } from '@/components/home/StoryHome'
import { EntryList } from '@/components/journal/EntryList'
import { EchoList } from '@/components/journal/MarginNotes'
import { posts } from '@/content/blog/publication'
import { moments, themes } from '@/content/story'
import { findClosestEntriesByYear } from '@/lib/journal'
import { buildStory } from '@/lib/story'

// "Around this date" depends on today, so refresh the page every hour.
export const revalidate = 3600

const story = buildStory(posts, moments, themes)

export default function Page() {
  const echoes = findClosestEntriesByYear(new Date(), posts).filter(
    (echo) => echo.post !== posts[0],
  )

  return (
    <main>
      <h1 className="sr-only">Chase Fagen&apos;s travel journal</h1>
      <StoryHome {...story} entryCount={posts.length} />

      <div className="bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-16 gap-y-12 px-4 pb-20 sm:px-8">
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
            <Link
              href="/blog"
              className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 hover:text-accent"
            >
              All {posts.length} entries
            </Link>
          </section>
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
        </div>
      </div>
    </main>
  )
}
