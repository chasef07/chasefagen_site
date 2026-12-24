import Link from 'next/link'

import GlobeExperience from '@/components/globe/GlobeExperience'
import { CountryFlag } from '@/components/journal/CountryFlag'
import { PageHeader } from '@/components/journal/PageHeader'
import { getPostsForCountry } from '@/content/blog/publication'
import { countryPages, journeyRoute } from '@/content/world-journey'
import { getCountry, regions, type Region } from '@/lib/countries'

export const metadata = {
  title: 'World View | Chase Fagen',
  description:
    'Explore Chase Fagen’s travel journal by country and route around the world.',
}

export default function WorldPage() {
  const groups = (Object.keys(regions) as Region[])
    .map((region) => ({
      region,
      countries: countryPages.filter(
        (country) => getCountry(country.name)?.region === region,
      ),
    }))
    .filter(({ countries }) => countries.length > 0)

  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <PageHeader
        eyebrow={
          <>
            {countryPages.length} countries · {journeyRoute.length} stops
          </>
        }
        title="World view"
        lede="Rotate the journey, choose a flag, and drop directly into the stories collected there."
      />

      <div className="flex flex-wrap gap-x-16 gap-y-12 pt-12">
        <section
          aria-label="Journey atlas"
          className="min-w-0 flex-[999_1_34rem]"
        >
          <GlobeExperience />
        </section>

        <nav
          aria-label="Countries"
          className="flex min-w-0 flex-[1_1_16rem] flex-col gap-9 font-mono text-[13px]"
        >
          {groups.map(({ region, countries }) => (
            <section key={region} className="flex flex-col gap-3">
              <h2 className="flex items-center gap-2 border-b border-rule pb-2 text-xs font-medium tracking-[0.12em] text-ink-soft uppercase">
                <span
                  aria-hidden="true"
                  className={`size-2.5 ${regions[region].fill}`}
                />
                {regions[region].name}
              </h2>
              <ul className="flex flex-col">
                {countries.map((country) => (
                  <li key={country.slug}>
                    <Link
                      href={`/countries/${country.slug}`}
                      className="flex min-h-9 items-center gap-3 hover:text-accent"
                    >
                      <CountryFlag country={country.name} />
                      <span className="flex-1">{country.name}</span>
                      <span className="text-ink-soft">
                        {getPostsForCountry(country.name).length}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      </div>
    </main>
  )
}
