import { CountryFlag } from '@/components/journal/CountryFlag'

/** The blue band that opens every page except the home page. */
export function PageHeader({
  title,
  details,
  lede,
  country,
}: {
  title: string
  details?: React.ReactNode
  lede?: string
  /** Shows this country's flag beside the title. */
  country?: string
}) {
  return (
    <header className="bg-sea">
      <div className="page-width flex flex-wrap items-center justify-between gap-x-12 gap-y-6 pt-8 pb-10 sm:pt-12 sm:pb-14">
        <div className="flex min-w-0 flex-[999_1_30rem] flex-col gap-4">
          <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.02] font-semibold tracking-[-0.02em] text-balance">
            {title}
          </h1>
          {details && <p className="text-lg">{details}</p>}
          {lede && <p className="max-w-2xl text-xl leading-relaxed">{lede}</p>}
        </div>
        {country && (
          <CountryFlag
            country={country}
            className="order-first rounded-sm text-[56px] outline outline-black/20 sm:order-none sm:text-[112px]"
          />
        )}
      </div>
    </header>
  )
}
