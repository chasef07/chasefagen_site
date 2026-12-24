'use client'

import { useEffect, useRef, useState } from 'react'

import {
  createGlobe,
  MAX_ZOOM,
  MIN_ZOOM,
  type Globe,
  type Land,
} from '@/components/globe/globe'
import { LAND_URL } from '@/components/globe/land'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryStop } from '@/lib/story'

const ZOOM_STEP = 1.7

export function StoryGlobe({
  ref,
  stops,
  start,
  label,
  isSmall = false,
  className = '',
  onCountry,
  onTouch,
}: {
  ref: React.RefObject<Globe | null>
  stops: StoryStop[]
  start: number
  label: string
  /** Shows one large flag for the last stop and leaves out the zoom buttons. */
  isSmall?: boolean
  className?: string
  onCountry?: (code: string) => void
  onTouch?: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const flags = useRef<HTMLDivElement>(null)
  const handlers = useRef({ onCountry, onTouch })
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const flagStops = isSmall
    ? stops.slice(-1)
    : stops.filter(
        ({ code }, index) =>
          stops.findIndex((other) => other.code === code) === index,
      )

  useEffect(() => {
    handlers.current = { onCountry, onTouch }
  }, [onCountry, onTouch])

  useEffect(() => {
    if (!canvas.current || !flags.current) return
    const globe = createGlobe({
      canvas: canvas.current,
      flags: flags.current,
      stops,
      start,
      flagShare: isSmall ? 1 / 4.5 : undefined,
      onCountry: (code) => handlers.current.onCountry?.(code),
      onTouch: () => handlers.current.onTouch?.(),
      onZoom: setZoom,
    })
    ref.current = globe

    // Without the outlines the globe still shows the route and the flags.
    // A globe that a phone hides never asks for them.
    const request = new AbortController()
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      visibility.disconnect()
      fetch(LAND_URL, { signal: request.signal })
        .then((response) => (response.ok ? response.json() : []))
        .then((land: Land) => globe.setLand(land))
        .catch(() => {})
    })
    visibility.observe(canvas.current)

    return () => {
      visibility.disconnect()
      request.abort()
      globe.destroy()
      ref.current = null
    }
  }, [ref, stops, start, isSmall])

  const zoomButtons = [
    { name: 'Zoom in', sign: '+', to: zoom * ZOOM_STEP, off: zoom >= MAX_ZOOM },
    {
      name: 'Zoom out',
      sign: '−',
      to: zoom / ZOOM_STEP,
      off: zoom <= MIN_ZOOM,
    },
  ]

  return (
    <div className={`relative aspect-square overflow-hidden ${className}`}>
      <div className="absolute inset-[3%] rounded-full bg-sea-deep" />
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      <div ref={flags} aria-hidden="true" className="pointer-events-none">
        {flagStops.map(({ code, country }) => (
          <span
            key={code}
            data-code={code}
            className="absolute top-0 left-0 leading-none"
            hidden
          >
            <CountryFlag
              country={country}
              className="block! rounded-none! align-top outline-ink/60!"
            />
          </span>
        ))}
      </div>
      {!isSmall && (
        <div className="absolute right-px bottom-px z-10 flex flex-col gap-1.5">
          {zoomButtons.map(({ name, sign, to, off }) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-disabled={off}
              onClick={() => {
                onTouch?.()
                if (!off) ref.current?.zoomTo(to)
              }}
              className="grid size-11 place-items-center rounded-full bg-white text-2xl outline outline-ink/25 leading-none font-semibold hover:bg-sun aria-disabled:cursor-default aria-disabled:bg-white/50 aria-disabled:text-ink/50"
            >
              {sign}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
