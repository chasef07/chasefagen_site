import Image from 'next/image'
import Link from 'next/link'

import { EntryList } from '@/components/journal/EntryList'
import { MarginNote } from '@/components/journal/MarginNotes'
import { PageHeader } from '@/components/journal/PageHeader'
import {
  getArchivesForCountry,
  getPostsForCountry,
} from '@/content/blog/publication'
import { foodData } from '@/content/food-data'
import type { CountryPage } from '@/content/world-journey'
import { getCountry, regions } from '@/lib/countries'

export function CountryDossier({ country }: { country: CountryPage }) {
  const posts = getPostsForCountry(country.name)
  const archives = getArchivesForCountry(country.name)
  const dishes = foodData[country.name] ?? []
  const region = getCountry(country.name)?.region

  return (
    <main>
      <PageHeader
        title={country.name}
        details={region && regions[region]}
        lede={country.description}
        country={country.name}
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
            <EntryList posts={posts} />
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
    </main>
  )
}
