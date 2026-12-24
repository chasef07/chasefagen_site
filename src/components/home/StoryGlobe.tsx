'use client'

import { useEffect, useRef, useState } from 'react'

import {
  createGlobe,
  MAX_ZOOM,
  MIN_ZOOM,
  type Globe,
  type Land,
} from '@/components/home/globe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryStop } from '@/lib/story'

const ZOOM_STEP = 1.7

export function StoryGlobe({
  ref,
  stops,
  start,
  label,
  onCountry,
  onTouch,
}: {
  ref: React.RefObject<Globe | null>
  stops: StoryStop[]
  start: number
  label: string
  onCountry: (code: string) => void
  onTouch: () => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const flags = useRef<HTMLDivElement>(null)
  const handlers = useRef({ onCountry, onTouch })
  const [zoom, setZoom] = useState(MIN_ZOOM)
  const flagStops = stops.filter(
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
      onCountry: (code) => handlers.current.onCountry(code),
      onTouch: () => handlers.current.onTouch(),
      onZoom: setZoom,
    })
    ref.current = globe

    // Without the outlines the globe still shows the route and the flags.
    const request = new AbortController()
    fetch('/data/land.json', { signal: request.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((land: Land) => globe.setLand(land))
      .catch(() => {})

    return () => {
      request.abort()
      globe.destroy()
      ref.current = null
    }
  }, [ref, stops, start])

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
    <div className="relative mx-auto aspect-square w-full max-w-[20.5rem] overflow-hidden md:max-w-none">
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
              className="block! align-top outline outline-ink/60"
            />
          </span>
        ))}
      </div>
      <div className="absolute right-0 bottom-0 z-10 flex flex-col gap-1.5">
        {zoomButtons.map(({ name, sign, to, off }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            aria-disabled={off}
            onClick={() => {
              onTouch()
              if (!off) ref.current?.zoomTo(to)
            }}
            className="grid size-11 place-items-center rounded-full bg-white text-2xl leading-none font-semibold hover:bg-sun aria-disabled:cursor-default aria-disabled:bg-white/50 aria-disabled:text-ink/50"
          >
            {sign}
          </button>
        ))}
      </div>
    </div>
  )
}
