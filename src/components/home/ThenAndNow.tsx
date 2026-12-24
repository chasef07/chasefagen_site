'use client'

import Link from 'next/link'
import { useState } from 'react'

import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryTheme } from '@/lib/story'

export function ThenAndNow({ themes }: { themes: StoryTheme[] }) {
  const [selected, setSelected] = useState(0)

  return (
    <section aria-labelledby="then-and-now-heading" className="bg-sun">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-12 sm:px-8 sm:py-16">
        <h2
          id="then-and-now-heading"
          className="font-display text-4xl font-semibold sm:text-[2.75rem]"
        >
          Then and now
        </h2>
        <div className="flex flex-wrap gap-2">
          {themes.map(({ question }, index) => (
            <button
              key={question}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className="min-h-11 rounded-full border-2 border-ink px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-white"
            >
              {question}
            </button>
          ))}
        </div>
        <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13.5rem),1fr))] gap-x-6 gap-y-8 pt-2">
          {themes[selected].moments.map((moment) => (
            <li
              key={moment.url}
              className="flex flex-col gap-3 border-t-[3px] border-ink pt-3.5"
            >
              <p className="flex items-center gap-2.5 font-semibold">
                <CountryFlag
                  country={moment.country}
                  className="rounded-xs text-2xl outline outline-black/20"
                />
                {moment.date}
              </p>
              <blockquote
                cite={moment.url}
                className="flex-1 font-display text-2xl leading-tight font-semibold"
              >
                {moment.quote}
              </blockquote>
              <Link
                href={moment.url}
                className="flex min-h-11 w-fit items-center underline underline-offset-4 hover:text-accent"
              >
                {moment.place}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
