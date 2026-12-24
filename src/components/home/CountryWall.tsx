'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { IntentLink } from '@/components/journal/IntentLink'
import type { StoryCountry } from '@/lib/story'

const flagSize = (entries: number) => Math.round(33 + Math.sqrt(entries) * 13)

const PLACE_KEY = 'wall-country'

export function CountryWall({
  countries,
  initialCode,
}: {
  countries: StoryCountry[]
  initialCode?: string
}) {
  const [selectedCode, setSelectedCode] = useState(initialCode)
  const heading = useRef<HTMLHeadingElement>(null)
  const selected = countries.find(({ code }) => code === selectedCode)

  // Coming back from an entry keeps the country it was picked from.
  useEffect(() => {
    const code = sessionStorage.getItem(PLACE_KEY)
    sessionStorage.removeItem(PLACE_KEY)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- known only in the browser
    if (code) setSelectedCode(code)
  }, [])

  /** The entries can be far below the flags, so take the reader to them. */
  function select(code: string) {
    setSelectedCode(code)
    if (!heading.current) return
    heading.current.focus({ preventScroll: true })
    const { top, bottom } = heading.current.getBoundingClientRect()
    if (top < 0 || bottom > innerHeight) {
      heading.current.scrollIntoView({
        block: 'center',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      })
    }
  }

  return (
    <section aria-labelledby="countries-heading" className="bg-paper">
      <div className="page-width flex flex-col gap-8 py-12 sm:py-16">
        <h2
          id="countries-heading"
          className="font-display text-4xl leading-tight font-semibold text-balance sm:text-[2.75rem]"
        >
          Every country, sized by how much I wrote
        </h2>
        <ul className="flex flex-wrap items-end gap-x-3 gap-y-6 sm:gap-x-4">
          {countries.map(({ name, code, entries }) => (
            <li key={code}>
              <button
                type="button"
                aria-pressed={code === selectedCode}
                aria-label={`${name}, ${entries.length} ${entries.length === 1 ? 'entry' : 'entries'}`}
                onClick={() => select(code)}
                className="group flex min-h-11 w-min flex-col gap-1.5 text-left text-sm leading-tight aria-pressed:font-semibold aria-pressed:text-route"
              >
                <span
                  className="leading-none"
                  style={{ fontSize: flagSize(entries.length) }}
                >
                  <CountryFlag
                    country={name}
                    className="align-bottom group-aria-pressed:outline-4 group-aria-pressed:outline-offset-2 group-aria-pressed:outline-route"
                  />
                </span>
                <span>
                  {name}
                  <span className="block font-normal text-ink-soft">
                    {entries.length}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {selected && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <h3
                ref={heading}
                tabIndex={-1}
                aria-live="polite"
                className="font-display text-3xl font-semibold"
              >
                {selected.name}, {selected.entries.length}{' '}
                {selected.entries.length === 1 ? 'entry' : 'entries'}
              </h3>
              {selected.href && (
                <Link href={selected.href} className="text-link">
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
                    onClick={() =>
                      sessionStorage.setItem(PLACE_KEY, selected.code)
                    }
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
