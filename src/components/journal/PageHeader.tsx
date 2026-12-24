import { HeaderGlobe } from '@/components/globe/HeaderGlobe'
import { preloadLand } from '@/components/globe/land'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryStop } from '@/lib/story'

/** The blue band that opens every page except the home page. */
export function PageHeader({
  title,
  details,
  lede,
  country,
  route = [],
}: {
  title: string
  details?: React.ReactNode
  lede?: string
  /** Shows this country's flag beside the details. */
  country?: string
  /** Shows a globe with the route up to its last stop. */
  route?: StoryStop[]
}) {
  const hasGlobe = route.length > 0
  if (hasGlobe) preloadLand()
  return (
    <header className="bg-sea">
      {/* On a phone the globe sits beside the details, under a full-width title. */}
      <div className="page-width grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-x-6 gap-y-4 pt-6 pb-8 sm:flex sm:justify-between sm:gap-x-12 sm:pt-10 sm:pb-12">
        <div className="contents min-w-0 sm:flex sm:flex-col sm:gap-4">
          <h1 className="col-span-full font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {details && (
            <div
              className={`flex gap-x-3 gap-y-2 text-lg leading-snug sm:flex-row sm:items-center ${hasGlobe ? 'flex-col' : 'col-span-full items-center'}`}
            >
              {country && (
                <CountryFlag
                  country={country}
                  className="text-[30px] sm:text-[42px]"
                />
              )}
              <p>{details}</p>
            </div>
          )}
          {lede && (
            <p
              className={`max-w-2xl text-xl leading-relaxed ${details || !hasGlobe ? 'col-span-full row-start-3' : ''}`}
            >
              {lede}
            </p>
          )}
        </div>
        {hasGlobe && <HeaderGlobe route={route} />}
      </div>
    </header>
  )
}
