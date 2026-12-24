'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { Globe } from '@/components/globe/globe'
import { StoryGlobe } from '@/components/globe/StoryGlobe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryLeg, StoryStop } from '@/lib/story'

/** How far down the window a leg becomes the current one. */
const READING_LINE = 0.25
/** The globe turns over this many pixels at the end of a leg, then rests. */
const TURN_PIXELS = 160

/**
 * Stays on screen beside the legs of the trip. The page's scroll position turns
 * the globe, and each flag jumps to the latest stay in that country.
 */
export function RouteGlobe({
  legs,
  stops,
}: {
  /** In the order they appear on the page. */
  legs: Pick<StoryLeg, 'id' | 'country' | 'code' | 'stop'>[]
  stops: StoryStop[]
}) {
  const globe = useRef<Globe>(null)
  const flags = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  const jumps = legs.filter(
    ({ code }, at) => legs.findIndex((leg) => leg.code === code) === at,
  )

  useEffect(() => {
    const sections = legs.map(({ id }) => document.getElementById(id)!)
    let shown = 0
    let frame = 0

    function follow() {
      frame = 0
      const line = innerHeight * READING_LINE
      const at = Math.max(
        0,
        sections.findLastIndex(
          (section) => section.getBoundingClientRect().top <= line,
        ),
      )
      const { bottom, height } = sections[at].getBoundingClientRect()
      const turn = Math.min(TURN_PIXELS, height / 2)
      const next = Math.min(legs.length - 1, at + 1)
      const share = Math.max(0, Math.min(1, 1 - (bottom - line) / turn))
      if (Math.abs(at - shown) > 1) globe.current?.flyTo(legs[at].stop)
      else {
        globe.current?.show({
          from: legs[at].stop,
          to: legs[next].stop,
          share,
        })
      }
      shown = at
      setIndex(share < 0.5 ? at : next)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(follow)
    }

    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', onScroll)
    }
  }, [legs])

  // On a phone the flags are one long row, so keep the current one in view.
  useEffect(() => {
    const row = flags.current
    const flag = row?.querySelector<HTMLElement>('[aria-current]')
    if (!row || !flag) return
    row.scrollLeft = flag.offsetLeft - (row.clientWidth - flag.offsetWidth) / 2
  }, [index])

  const goToCountry = useCallback(
    (code: string) => {
      const leg = legs.find((item) => item.code === code)
      if (leg) location.hash = leg.id
    },
    [legs],
  )

  return (
    <div className="sticky top-0 z-20 -mx-4 bg-sea sm:-mx-8 lg:top-6 lg:order-last lg:mx-0 lg:self-start lg:bg-transparent">
      <StoryGlobe
        ref={globe}
        stops={stops}
        start={legs[0].stop}
        label={`Globe turned to ${legs[index].country}, with the route up to there. Choose a country to jump to its entries.`}
        onCountry={goToCountry}
        className="hidden lg:block"
      />
      <nav aria-label="Jump to a country" className="lg:mt-4">
        <ul
          ref={flags}
          className="no-scrollbar relative flex overflow-x-auto px-3 lg:flex-wrap lg:justify-center lg:px-0"
        >
          {jumps.map(({ id, code, country }) => (
            <li key={code}>
              <a
                href={`#${id}`}
                title={country}
                aria-label={country}
                aria-current={code === legs[index].code ? 'true' : undefined}
                className="group grid h-12 w-11 place-items-center border-b-4 border-transparent aria-[current=true]:border-route lg:h-10 lg:w-9"
              >
                <CountryFlag
                  country={country}
                  className="rounded-xs text-[21px] outline outline-black/20 transition-transform group-hover:scale-125"
                />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
