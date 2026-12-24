'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { StoryGlobe } from '@/components/home/StoryGlobe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryMoment, StoryStop } from '@/lib/story'

const arrowClass =
  'grid size-12 shrink-0 place-items-center rounded-full bg-ink text-xl leading-none text-white hover:bg-ink-soft'

export function FollowTheStory({
  moments,
  stops,
  entryCount,
  onCountry,
}: {
  moments: StoryMoment[]
  stops: StoryStop[]
  entryCount: number
  onCountry: (code: string) => void
}) {
  const strip = useRef<HTMLOListElement>(null)
  const [index, setIndex] = useState(moments.length - 1)
  const moment = moments[index]

  const step = (by: number) =>
    setIndex((current) => (current + by + moments.length) % moments.length)

  useEffect(() => {
    const list = strip.current
    const item = list?.children[index]
    if (!list || !(item instanceof HTMLElement)) return
    list.scrollLeft =
      item.offsetLeft - list.clientWidth / 2 + item.offsetWidth / 2
  }, [index])

  return (
    <section
      aria-label="Follow the story"
      className="mx-auto max-w-6xl px-4 pt-2 pb-7 sm:px-8"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        else if (event.key === 'ArrowLeft') step(-1)
        else return
        event.preventDefault()
      }}
    >
      <div className="grid items-center gap-x-12 gap-y-3 md:grid-cols-2">
        <StoryGlobe
          stops={stops}
          stop={moment.stop}
          label={`Globe turned to ${moment.place}, with the route so far. Drag to look around, or choose a country below.`}
          onCountry={onCountry}
        />

        <div className="flex flex-col gap-4 md:min-h-[27rem] md:justify-center">
          <div className="flex items-center gap-3">
            <CountryFlag
              country={moment.country}
              className="rounded-xs text-[42px] outline outline-black/20"
            />
            <p
              id="moment-place"
              className="mr-auto min-w-0 leading-tight font-semibold"
            >
              {moment.place}
              <span className="block font-normal">
                {moment.isLatest && 'Latest entry, '}
                {moment.date}
              </span>
            </p>
            <button
              type="button"
              aria-label="Previous story"
              onClick={() => step(-1)}
              className={arrowClass}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next story"
              onClick={() => step(1)}
              className={arrowClass}
            >
              →
            </button>
          </div>
          <p
            aria-live="polite"
            aria-describedby="moment-place"
            className="font-display text-[clamp(1.75rem,3.8vw,2.75rem)] leading-[1.1] font-semibold text-balance"
          >
            {moment.heading}
          </p>
          {moment.photo && (
            <div className="relative h-48 overflow-hidden rounded-md bg-sea-deep sm:h-56">
              <Image
                key={moment.photo.src}
                src={moment.photo.src}
                alt={moment.photo.alt}
                fill
                sizes="(max-width: 768px) 100vw, 520px"
                className="object-cover"
                style={{ objectPosition: moment.photo.position }}
              />
            </div>
          )}
          <Link
            href={moment.url}
            className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 hover:text-accent"
          >
            Read entry {moment.entryNumber} of {entryCount}
          </Link>
        </div>
      </div>

      <ol
        ref={strip}
        aria-label="Stories in order"
        className="no-scrollbar relative mt-4 flex gap-1 overflow-x-auto p-1"
      >
        {moments.map((item, itemIndex) => (
          <li key={item.url} className="flex-[1_0_3rem]">
            <button
              type="button"
              aria-label={`${item.place}, ${item.date}`}
              aria-current={itemIndex === index ? 'true' : undefined}
              onClick={() => setIndex(itemIndex)}
              className="group grid min-h-12 w-full place-items-center border-b-4 border-transparent aria-[current=true]:border-route"
            >
              <CountryFlag
                country={item.country}
                className="rounded-xs text-[27px] opacity-65 outline outline-black/20 group-hover:opacity-100 group-aria-[current=true]:opacity-100"
              />
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
