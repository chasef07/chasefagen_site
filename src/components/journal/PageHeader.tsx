import { HeaderGlobe } from '@/components/globe/HeaderGlobe'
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
  return (
    <header className="bg-sea">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-12 gap-y-6 pt-6 pb-10 sm:flex-nowrap sm:pt-10 sm:pb-12">
        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {details && (
            <div className="flex items-center gap-3 text-lg leading-snug">
              {country && (
                <CountryFlag
                  country={country}
                  className="rounded-xs text-[42px] outline outline-black/20"
                />
              )}
              <p>{details}</p>
            </div>
          )}
          {lede && <p className="max-w-2xl text-xl leading-relaxed">{lede}</p>}
        </div>
        {route.length > 0 && <HeaderGlobe route={route} />}
      </div>
    </header>
  )
}
