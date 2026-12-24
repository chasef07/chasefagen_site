'use client'

import { useEffect, useRef } from 'react'

import { createGlobe, type Globe, type Land } from '@/components/home/globe'
import { CountryFlag } from '@/components/journal/CountryFlag'
import type { StoryStop } from '@/lib/story'

export function StoryGlobe({
  stops,
  stop,
  label,
  onCountry,
}: {
  stops: StoryStop[]
  stop: number
  label: string
  onCountry: (code: string) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const flags = useRef<HTMLDivElement>(null)
  const globe = useRef<Globe>(null)
  const latest = useRef({ stop, onCountry })
  const flagStops = stops.filter(
    ({ code }, index) =>
      stops.findIndex((other) => other.code === code) === index,
  )

  useEffect(() => {
    latest.current = { stop, onCountry }
    globe.current?.turnTo(stop)
  }, [stop, onCountry])

  useEffect(() => {
    if (!canvas.current || !flags.current) return
    const instance = createGlobe({
      canvas: canvas.current,
      flags: flags.current,
      stops,
      start: latest.current.stop,
      onCountry: (code) => latest.current.onCountry(code),
    })
    globe.current = instance

    // Without the outlines the globe still shows the route and the flags.
    const request = new AbortController()
    fetch('/data/land.json', { signal: request.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((land: Land) => instance.setLand(land))
      .catch(() => {})

    return () => {
      request.abort()
      instance.destroy()
      globe.current = null
    }
  }, [stops])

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
    </div>
  )
}
