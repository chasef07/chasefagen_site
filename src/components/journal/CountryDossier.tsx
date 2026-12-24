import Image from 'next/image'
import Link from 'next/link'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { EntryList } from '@/components/journal/EntryList'
import { MarginNote } from '@/components/journal/MarginNotes'
import { NeighborNav } from '@/components/journal/NeighborNav'
import { PageHeader } from '@/components/journal/PageHeader'
import {
  getArchivesForCountry,
  getPostsForCountry,
  type PublishedPost,
} from '@/content/blog/publication'
import { foodData } from '@/content/food-data'
import type { CountryPage } from '@/content/country-pages'
import { vlogsData } from '@/content/vlogs-data'
import { getCountry, regions } from '@/lib/countries'
import { DEFAULT_POSITION } from '@/lib/images'
import { routeToCountry, story, type StoryCountry } from '@/lib/story'

function toNeighbor(hint: string, country?: StoryCountry) {
  if (!country?.href) return undefined
  return {
    href: country.href,
    hint,
    label: (
      <>
        <CountryFlag country={country.name} />
        {country.name}
      </>
    ),
  }
}

/** One photo from each of a few entries, spread across the whole stay. */
function pickPhotos(posts: PublishedPost[]) {
  const told = posts.filter(({ images }) => images.length > 0).reverse()
  const count = Math.min(4, told.length)
  if (count < 3) return []
  return Array.from({ length: count }, (_, index) => {
    const { url, title, images } =
      told[Math.round((index * (told.length - 1)) / (count - 1))]
    return { url, title, image: images[0] }
  })
}

export function CountryDossier({ country }: { country: CountryPage }) {
  const posts = getPostsForCountry(country.name)
  const archives = getArchivesForCountry(country.name)
  const dishes = foodData[country.name] ?? []
  const { region } = getCountry(country.name)
  const photos = pickPhotos(posts)
  const videos = vlogsData.filter(({ countries }) =>
    countries.includes(country.name),
  )
  // The USA has no page of its own, so the trip skips over it here.
  const trip = story.countries.filter(({ href }) => href)
  const place = trip.findIndex(({ name }) => name === country.name)
  const [before, after] = [trip[place - 1], trip[place + 1]]

  return (
    <main>
      <PageHeader
        title={country.name}
        details={regions[region]}
        lede={country.description}
        country={country.name}
        route={routeToCountry(country.name)}
      />

      {photos.length > 0 && (
        <ul
          className={`page-width grid gap-3 pt-10 ${photos.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'}`}
        >
          {photos.map(({ url, title, image }) => (
            <li key={url}>
              <Link
                href={url}
                className="group relative block aspect-[3/4] overflow-hidden rounded-md bg-paper-deep"
              >
                <Image
                  src={image.src}
                  alt={title}
                  fill
                  loading="eager"
                  sizes="(max-width: 640px) 50vw, 270px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  style={{
                    objectPosition: image.imagePosition ?? DEFAULT_POSITION,
                  }}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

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
              <ul className="flex flex-col">
                {archives.map((archive) => (
                  <li key={archive.url}>
                    <Link href={archive.url} className="text-link">
                      {archive.displayDate}
                    </Link>
                  </li>
                ))}
              </ul>
            </MarginNote>
          )}
          {videos.length > 0 && (
            <MarginNote title="Videos">
              <ul className="flex flex-col">
                {videos.map((video) => (
                  <li key={video.id}>
                    <a
                      href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-link"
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
          <div
            className={`grid gap-x-6 gap-y-10 border-t border-ink pt-6 ${dishes.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}
          >
            {dishes.map((dish) => (
              <figure
                key={dish.name}
                className={`grid content-start gap-x-6 gap-y-3 ${dishes.length > 1 ? '' : 'sm:grid-cols-[minmax(0,20rem)_1fr]'}`}
              >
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

      <NeighborNav
        label="Along the route"
        before={toNeighbor('Country before', before)}
        after={toNeighbor('Country after', after)}
      />
    </main>
  )
}
