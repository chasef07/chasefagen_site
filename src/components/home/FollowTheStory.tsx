'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

import type { Globe } from '@/components/globe/globe'
import { StoryGlobe } from '@/components/globe/StoryGlobe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryCountry, StoryMoment, StoryStop } from '@/lib/story'

const READ_MS = 6500
const SLIDE_MS = 1200

const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2
const prefersStill = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches

const roundButton =
  'grid size-12 shrink-0 place-items-center rounded-full bg-ink text-xl leading-none text-white hover:bg-ink-soft'

/**
 * A carousel of posts and a globe that move as one. The carousel's scroll
 * position is the only state they share, so a swipe turns the globe with it.
 */
export function FollowTheStory({
  moments,
  stops,
  countries,
  entryCount,
}: {
  moments: StoryMoment[]
  stops: StoryStop[]
  countries: StoryCountry[]
  entryCount: number
}) {
  // The newest entry opens the page, and the next one starts from the beginning.
  const [slides] = useState(() => [
    ...moments.slice(-1),
    ...moments.slice(0, -1),
  ])
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLOListElement>(null)
  const globe = useRef<Globe>(null)
  const slide = useRef(0)
  const [index, setIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isResting, setIsResting] = useState(false)
  const current = slides[index]

  const stop = useCallback(() => setIsPlaying(false), [])

  function releaseTrack() {
    cancelAnimationFrame(slide.current)
    if (track.current) track.current.style.scrollSnapType = ''
  }

  const goTo = useCallback(
    (next: number) => {
      const list = track.current
      if (!list) return
      releaseTrack()
      const width = list.clientWidth
      const from = list.scrollLeft
      const isNeighbor = Math.abs(next - from / width) <= 1

      if (!isNeighbor || prefersStill()) {
        globe.current?.flyTo(slides[next].stop)
        list.scrollLeft = next * width
        return
      }
      // Snapping would fight the animation, so it is off until the slide lands.
      list.style.scrollSnapType = 'none'
      let startedAt: number | undefined
      const move = (now: number) => {
        startedAt ??= now
        const share = Math.min(1, (now - startedAt) / SLIDE_MS)
        list.scrollLeft = from + (next * width - from) * easeInOut(share)
        if (share < 1) slide.current = requestAnimationFrame(move)
        else releaseTrack()
      }
      slide.current = requestAnimationFrame(move)
    },
    [slides],
  )

  const step = (by: number) => {
    stop()
    goTo((index + by + slides.length) % slides.length)
  }

  function goToCountry(code: string) {
    stop()
    const country = countries.find((item) => item.code === code)
    const next = slides.findIndex(
      (item, itemIndex) => itemIndex > 0 && item.country === country?.name,
    )
    if (next >= 0) goTo(next)
  }

  function followScroll() {
    const list = track.current
    if (!list) return
    const position = list.scrollLeft / list.clientWidth
    // Whole slides can land a fraction of a pixel off.
    const settled = Math.abs(position - Math.round(position)) < 0.002
    const at = settled ? Math.round(position) : position
    const from = Math.max(0, Math.min(slides.length - 1, Math.floor(at)))
    const to = Math.min(slides.length - 1, from + 1)
    globe.current?.show({
      from: slides[from].stop,
      to: slides[to].stop,
      share: Math.max(0, at - from),
    })
    setIndex(Math.max(0, Math.min(slides.length - 1, Math.round(at))))
  }

  // Keep the same post in place when the page changes width.
  useEffect(() => {
    const list = track.current
    if (!list) return
    let width = list.clientWidth
    const observer = new ResizeObserver(() => {
      if (list.clientWidth === width) return
      const position = Math.round(list.scrollLeft / width)
      width = list.clientWidth
      list.scrollLeft = position * width
    })
    observer.observe(list)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(slide.current)
    }
  }, [])

  // Play only while someone can see it and nobody is reading or pointing at it.
  useEffect(() => {
    if (!section.current) return
    const observer = new IntersectionObserver(
      ([entry]) => setIsResting(!entry.isIntersecting),
      { threshold: 0.5 },
    )
    observer.observe(section.current)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- known only in the browser
    if (prefersStill()) setIsPlaying(false)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isPlaying || isResting) return
    const timer = setTimeout(() => {
      if (!document.hidden) goTo((index + 1) % slides.length)
    }, READ_MS)
    return () => clearTimeout(timer)
  }, [index, isPlaying, isResting, goTo, slides.length])

  return (
    <section
      ref={section}
      aria-label="Follow the story"
      className="page-width pt-2 pb-6"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') step(1)
        else if (event.key === 'ArrowLeft') step(-1)
        else return
        event.preventDefault()
      }}
    >
      <div className="grid items-center gap-x-12 gap-y-4 md:grid-cols-2">
        <StoryGlobe
          ref={globe}
          stops={stops}
          start={slides[0].stop}
          label={`Globe turned to ${current.place}, with the route so far. Drag to look around, or choose a country below.`}
          onCountry={goToCountry}
          onTouch={stop}
          className="mx-auto w-full max-w-[20.5rem] md:max-w-none"
        />

        <div className="flex min-w-0 flex-col gap-4">
          <ol
            ref={track}
            aria-label="Stories"
            aria-live={isPlaying ? 'off' : 'polite'}
            onScroll={followScroll}
            onPointerDown={() => {
              stop()
              releaseTrack()
            }}
            onWheel={(event) => {
              if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
              stop()
              releaseTrack()
            }}
            className="no-scrollbar relative -mx-1 flex snap-x snap-mandatory items-center overflow-x-auto overscroll-x-contain"
          >
            {slides.map((moment, itemIndex) => (
              <li
                key={`${moment.url} ${moment.country}`}
                aria-hidden={itemIndex !== index}
                inert={itemIndex !== index}
                className="flex w-full shrink-0 snap-center snap-always flex-col gap-4 px-1"
              >
                <Slide moment={moment} entryCount={entryCount} />
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous story"
              onClick={() => step(-1)}
              className={roundButton}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next story"
              onClick={() => step(1)}
              className={roundButton}
            >
              →
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className="min-h-12 rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-white"
            >
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          </div>
        </div>
      </div>

      <ol
        aria-label="Countries in the order I visited them"
        className="mt-6 flex flex-wrap justify-center lg:justify-between"
      >
        {countries.map(({ name, code }) => (
          <li key={code}>
            <button
              type="button"
              title={name}
              aria-label={name}
              aria-current={name === current.country ? 'true' : undefined}
              onClick={() => goToCountry(code)}
              className="group grid h-11 w-[2.125rem] place-items-center border-b-4 border-transparent aria-[current=true]:border-route"
            >
              <CountryFlag
                country={name}
                className="rounded-xs text-[20px] outline outline-black/20 transition-transform group-hover:scale-125 group-aria-[current=true]:scale-115"
              />
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Slide({
  moment,
  entryCount,
}: {
  moment: StoryMoment
  entryCount: number
}) {
  return (
    <>
      <div className="flex items-center gap-3">
        <CountryFlag
          country={moment.country}
          className="rounded-xs text-[42px] outline outline-black/20"
        />
        <p className="min-w-0 leading-tight font-semibold">
          {moment.place}
          <span className="block font-normal">
            {moment.isLatest && 'Latest entry, '}
            {moment.date}
          </span>
        </p>
      </div>
      <p className="font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] font-semibold text-balance">
        {moment.heading}
      </p>
      {moment.photo && (
        <div className="relative h-44 overflow-hidden rounded-md bg-sea-deep sm:h-52">
          <Image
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
        draggable={false}
        className="flex min-h-11 w-fit items-center font-semibold underline underline-offset-4 hover:text-accent"
      >
        Read entry {moment.entryNumber} of {entryCount}
      </Link>
    </>
  )
}
