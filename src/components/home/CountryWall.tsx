import Link from 'next/link'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { IntentLink } from '@/components/journal/IntentLink'
import type { StoryCountry } from '@/lib/story'

const flagSize = (entries: number) => Math.round(33 + Math.sqrt(entries) * 14)

export function CountryWall({
  ref,
  countries,
  selectedCode,
  onSelect,
}: {
  ref: React.Ref<HTMLElement>
  countries: StoryCountry[]
  selectedCode?: string
  onSelect: (code: string) => void
}) {
  const selected = countries.find(({ code }) => code === selectedCode)

  return (
    <section
      ref={ref}
      aria-labelledby="countries-heading"
      className="bg-white [--color-rule:#c9dde2]"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-8 sm:py-16">
        <h2
          id="countries-heading"
          className="font-display text-4xl leading-tight font-semibold text-balance sm:text-[2.75rem]"
        >
          Every country, sized by how much I wrote
        </h2>
        <ul className="flex flex-wrap items-end gap-3 sm:gap-4">
          {countries.map(({ name, code, entries }) => (
            <li key={code}>
              <button
                type="button"
                aria-pressed={code === selectedCode}
                aria-label={`${name}, ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`}
                onClick={() => onSelect(code)}
                className="group flex min-h-11 w-min flex-col gap-1.5 text-left text-sm leading-tight aria-pressed:font-semibold aria-pressed:text-route"
              >
                <span
                  className="leading-none"
                  style={{ fontSize: flagSize(entries.length) }}
                >
                  <CountryFlag
                    country={name}
                    className="rounded-xs align-bottom outline outline-black/20 group-aria-pressed:outline-4 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-route"
                  />
                </span>
                {name}
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <div aria-live="polite" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3 className="font-display text-3xl font-semibold">
                {selected.name}, {selected.entries.length}{' '}
                {selected.entries.length === 1 ? 'entry' : 'entries'}
              </h3>
              {selected.href && (
                <Link
                  href={selected.href}
                  className="flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-accent"
                >
                  About {selected.name}
                </Link>
              )}
            </div>
            <ol className="gap-x-10 md:columns-2">
              {selected.entries.map(({ url, title, date }) => (
                <li
                  key={url}
                  className="break-inside-avoid border-t border-rule"
                >
                  <IntentLink
                    href={url}
                    className="flex min-h-11 items-center justify-between gap-4 py-2.5 hover:text-accent hover:underline"
                  >
                    {title}
                    <span className="shrink-0 text-sm text-ink-soft">
                      {date}
                    </span>
                  </IntentLink>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  )
}
