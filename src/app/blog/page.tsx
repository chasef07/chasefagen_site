import Image from 'next/image'
import Link from 'next/link'

import { RouteGlobe } from '@/components/globe/RouteGlobe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import { EntryList } from '@/components/journal/EntryList'
import { IntentLink } from '@/components/journal/IntentLink'
import { PageHeader } from '@/components/journal/PageHeader'
import { archives, posts } from '@/content/blog/publication'
import { formatDate } from '@/lib/dates'
import { DEFAULT_POSITION } from '@/lib/images'
import { generatePageMetadata } from '@/lib/seo'
import { story, type StoryLeg } from '@/lib/story'

export const metadata = generatePageMetadata({
  title: 'Every Entry',
  description: `All ${posts.length} entries from Chase Fagen's travel journal, country by country.`,
  path: '/blog',
  keywords: ['travel journal', 'travel stories'],
})

const legs = story.legs.toReversed()
const years = Map.groupBy(archives, ({ year }) => year)

export default function EntriesPage() {
  return (
    <main>
      <PageHeader
        title="Every entry"
        details={
          <>
            {posts.length} entries in {story.countries.length} countries, newest
            first.{' '}
            <a
              href="#months-heading"
              className="font-semibold underline underline-offset-4 hover:text-accent"
            >
              Jump to a month
            </a>
          </>
        }
      />

      <div className="page-width gap-x-16 lg:grid lg:grid-cols-[minmax(0,1fr)_21rem]">
        <RouteGlobe
          legs={legs.map(({ id, country, code, stop }) => ({
            id,
            country,
            code,
            stop,
          }))}
          stops={story.stops}
        />
        <ol className="min-w-0 pt-10 lg:pt-12">
          {legs.map((leg) => (
            <Leg key={leg.id} leg={leg} />
          ))}
        </ol>
      </div>

      <section
        aria-labelledby="months-heading"
        className="page-width flex flex-col gap-6 pt-6"
      >
        <h2 id="months-heading" className="font-display text-3xl font-semibold">
          By month
        </h2>
        {[...years].map(([year, months]) => (
          <div
            key={year}
            className="flex flex-col gap-x-8 gap-y-1 border-t border-rule pt-3 sm:flex-row"
          >
            <h3 className="w-16 shrink-0 py-2 font-display text-2xl leading-7 font-semibold">
              {year}
            </h3>
            <ul className="flex flex-wrap gap-x-5">
              {months.map(({ url, displayDate }) => (
                <li key={url}>
                  <IntentLink href={url} className="text-link">
                    {displayDate.split(' ')[0]}
                  </IntentLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  )
}

/** One stay in a country, on the red line that runs through the whole trip. */
function Leg({ leg: { id, country, href, posts } }: { leg: StoryLeg }) {
  const [first, last] = [posts[0], posts.at(-1)!].map(({ date }) =>
    formatDate(date, 'shortYear'),
  )
  const photos = posts
    .filter((post) => post.country === country && post.images.length > 0)
    .slice(-3)
    .reverse()

  return (
    <li
      id={id}
      className="relative scroll-mt-[20vh] pb-14 pl-9 before:absolute before:top-5 before:left-[13px] before:h-full before:w-[3px] before:bg-route last:before:hidden sm:pl-16 sm:before:left-[22px]"
    >
      <CountryFlag
        country={country}
        className="absolute! top-2 left-0 text-[21px] sm:top-1 sm:text-[36px]"
      />
      <section
        aria-labelledby={`${id}-heading`}
        className="flex flex-col gap-4"
      >
        <div>
          <h2
            id={`${id}-heading`}
            className="font-display text-3xl leading-tight font-semibold sm:text-4xl"
          >
            {href ? (
              <Link href={href} className="hover:text-accent">
                {country}
              </Link>
            ) : (
              country
            )}
          </h2>
          <p className="text-ink-soft">
            {first === last ? first : `${first} to ${last}`}, {posts.length}{' '}
            {posts.length === 1 ? 'entry' : 'entries'}
          </p>
        </div>
        {photos.length > 0 && (
          <ul className="grid grid-cols-3 gap-2 sm:gap-3">
            {photos.map(({ url, title, images: [image] }) => (
              <li key={url}>
                <IntentLink
                  href={url}
                  aria-label={title}
                  className="relative block aspect-[4/3] overflow-hidden rounded-md bg-paper-deep"
                >
                  <Image
                    src={image.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 33vw, 220px"
                    className="object-cover transition-transform duration-500 hover:scale-[1.03]"
                    style={{
                      objectPosition: image.imagePosition ?? DEFAULT_POSITION,
                    }}
                  />
                </IntentLink>
              </li>
            ))}
          </ul>
        )}
        <EntryList
          posts={[...posts].reverse()}
          dateFormat="short"
          showFlags={false}
        />
      </section>
    </li>
  )
}
