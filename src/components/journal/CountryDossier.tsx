import Image from 'next/image'
import Link from 'next/link'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { EntryList } from '@/components/journal/EntryList'
import { MarginNote } from '@/components/journal/MarginNotes'
import { PageHeader } from '@/components/journal/PageHeader'
import {
  getArchivesForCountry,
  getPostsForCountry,
} from '@/content/blog/publication'
import { foodData } from '@/content/food-data'
import type { CountryPage } from '@/content/world-journey'
import { vlogsData } from '@/content/vlogs-data'
import { getCountry, regions } from '@/lib/countries'
import { routeToCountry, story } from '@/lib/story'

export function CountryDossier({ country }: { country: CountryPage }) {
  const posts = getPostsForCountry(country.name)
  const archives = getArchivesForCountry(country.name)
  const dishes = foodData[country.name] ?? []
  const region = getCountry(country.name)?.region
  const videos = vlogsData.filter((vlog) => {
    const places: string[] = vlog.countries ?? [vlog.country]
    return places.includes(country.name)
  })
  // The USA has no page of its own, so the trip skips over it here.
  const trip = story.countries.filter(({ href }) => href)
  const place = trip.findIndex(({ name }) => name === country.name)
  const [before, after] = [trip[place - 1], trip[place + 1]]

  return (
    <main>
      <PageHeader
        title={country.name}
        details={region && regions[region]}
        lede={country.description}
        country={country.name}
        route={routeToCountry(country.name)}
      />

      <div className="page-width flex flex-wrap gap-x-16 gap-y-14 pt-12">
        <section
          aria-labelledby="entries-heading"
          className="flex min-w-0 flex-[999_1_34rem] flex-col gap-5"
        >
          <h2
            id="entries-heading"
            className="font-display text-3xl font-semibold"
          >
            Entries
          </h2>
          {posts.length > 0 ? (
            <EntryList posts={posts} showFlags={false} />
          ) : (
            <p className="border-t border-ink pt-4 text-lg text-ink-soft">
              This country is mapped, but no journal posts are attached.
            </p>
          )}
        </section>

        <aside className="flex min-w-0 flex-[1_1_16rem] flex-col gap-11">
          <MarginNote title="Highlights">
            <ul className="flex flex-col gap-1.5">
              {country.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </MarginNote>
          {archives.length > 0 && (
            <MarginNote title="Months here">
              <ul className="flex flex-col gap-1.5">
                {archives.map((archive) => (
                  <li key={archive.url}>
                    <Link href={archive.url} className="hover:text-accent">
                      {archive.displayDate}
                    </Link>
                  </li>
                ))}
              </ul>
            </MarginNote>
          )}
          {videos.length > 0 && (
            <MarginNote title="Videos">
              <ul className="flex flex-col gap-1.5">
                {videos.map((video) => (
                  <li key={video.id}>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-accent"
                    >
                      {video.title} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </MarginNote>
          )}
        </aside>
      </div>

      {dishes.length > 0 && (
        <section
          aria-labelledby="food-heading"
          className="page-width flex flex-col gap-5 pt-16"
        >
          <h2 id="food-heading" className="font-display text-3xl font-semibold">
            What I ate
          </h2>
          <div className="grid gap-x-6 gap-y-10 border-t border-ink pt-6 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <figure key={dish.name} className="flex flex-col gap-3">
                <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-paper-deep">
                  <Image
                    src={dish.image}
                    alt={dish.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 360px"
                    className="object-cover"
                  />
                </span>
                <figcaption className="flex flex-col gap-1">
                  <span className="font-display text-xl font-semibold">
                    {dish.name}
                  </span>
                  <span className="text-base leading-relaxed text-ink-soft">
                    {dish.description}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      <nav
        aria-label="Along the route"
        className="page-width grid gap-4 pt-16 sm:grid-cols-2"
      >
        {before?.href && (
          <Link href={before.href} className="group flex flex-col gap-1">
            <span className="text-ink-soft">← Country before</span>
            <span className="flex items-center gap-2.5 font-display text-xl font-semibold group-hover:text-accent">
              <CountryFlag
                country={before.name}
                className="rounded-xs outline outline-black/20"
              />
              {before.name}
            </span>
          </Link>
        )}
        {after?.href && (
          <Link
            href={after.href}
            className="group flex flex-col gap-1 sm:col-start-2 sm:items-end"
          >
            <span className="text-ink-soft">Country after →</span>
            <span className="flex items-center gap-2.5 font-display text-xl font-semibold group-hover:text-accent">
              {after.name}
              <CountryFlag
                country={after.name}
                className="rounded-xs outline outline-black/20"
              />
            </span>
          </Link>
        )}
      </nav>
    </main>
  )
}
