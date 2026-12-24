import {
  geoContains,
  geoDistance,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from 'd3-geo'

import type { StoryStop } from '@/lib/story'

export type Land = {
  code: string
  type: 'MultiPolygon'
  coordinates: [longitude: number, latitude: number][][][]
}[]

export type Globe = {
  turnTo: (stop: number) => void
  setLand: (land: Land) => void
  destroy: () => void
}

const TURN_MS = 1300
const TAP_SLOP = 5
/** Flags disappear just before the edge, where they would hang in the air. */
const VISIBLE_RADIANS = 1.45
const FLAG_RATIO = 4 / 3

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2

/** Draws the route on a canvas and keeps one flag element on each country visited. */
export function createGlobe({
  canvas,
  flags,
  stops,
  start,
  onCountry,
}: {
  canvas: HTMLCanvasElement
  flags: HTMLElement
  stops: StoryStop[]
  start: number
  onCountry: (code: string) => void
}): Globe {
  const context = canvas.getContext('2d')!
  const projection = geoOrthographic().clipAngle(90).precision(0.4)
  const path = geoPath(projection, context)
  const flagElements = [...flags.children] as HTMLElement[]
  const positions = new Map(
    stops.map(({ code, coordinates }) => [code, coordinates]),
  )
  const listeners = new AbortController()

  const style = getComputedStyle(canvas)
  const colors = {
    sea: style.getPropertyValue('--color-sea-deep'),
    border: style.getPropertyValue('--color-sea'),
    visited: style.getPropertyValue('--color-sun'),
    route: style.getPropertyValue('--color-route'),
    ink: style.getPropertyValue('--color-ink'),
    land: '#f4fbfb',
  }

  let land: Land = []
  let size = 0
  let frame = 0
  let target = start
  /** Position along the route: 2.5 is halfway from the third stop to the fourth. */
  let progress = start
  let center = stops[start].coordinates
  let drag:
    { x: number; y: number; from: typeof center; distance: number } | undefined

  function fillAndOutline(fill: string) {
    context.fillStyle = fill
    context.fill()
    context.stroke()
  }

  function draw() {
    if (size === 0) return
    projection
      .translate([size / 2, size / 2])
      .scale(size * 0.47)
      .rotate([-center[0], -center[1]])
    context.clearRect(0, 0, size, size)

    context.beginPath()
    path({ type: 'Sphere' })
    context.fillStyle = colors.sea
    context.fill()

    const reached = Math.floor(progress)
    const visited = new Set(stops.slice(0, reached + 1).map(({ code }) => code))
    context.strokeStyle = colors.border
    context.lineWidth = 0.7
    for (const country of land) {
      context.beginPath()
      path(country)
      fillAndOutline(visited.has(country.code) ? colors.visited : colors.land)
    }

    const route = stops
      .slice(0, reached + 1)
      .map(({ coordinates }) => coordinates)
    if (progress > reached) {
      route.push(
        geoInterpolate(
          stops[reached].coordinates,
          stops[reached + 1].coordinates,
        )(progress - reached),
      )
    }
    context.beginPath()
    path({ type: 'LineString', coordinates: route })
    context.strokeStyle = colors.route
    context.lineWidth = 2.2
    context.lineJoin = 'round'
    context.stroke()

    placeFlags(visited, stops[reached].code)
  }

  function placeFlags(visited: Set<string>, current: string) {
    context.strokeStyle = colors.ink
    for (const element of flagElements) {
      const code = element.dataset.code!
      const position = positions.get(code)!
      const point = projection(position)
      element.hidden =
        !visited.has(code) ||
        !point ||
        geoDistance(position, center) > VISIBLE_RADIANS
      if (element.hidden || !point) continue

      const isCurrent = code === current
      const width = size / (isCurrent ? 8.5 : 26)
      const [x, y] = point
      const top = y - width * 1.25
      context.lineWidth = isCurrent ? 2.5 : 1.3
      context.beginPath()
      context.moveTo(x, y)
      context.lineTo(x, top)
      context.stroke()
      element.style.fontSize = `${width / FLAG_RATIO}px`
      element.style.zIndex = isCurrent ? '1' : '0'
      element.style.transform = `translate(${x}px, ${top}px)`
    }
  }

  function turnTo(stop: number) {
    cancelAnimationFrame(frame)
    target = stop
    const fromProgress = progress
    const alongGlobe = geoInterpolate(center, stops[stop].coordinates)
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let startedAt: number | undefined

    function tick(now: number) {
      startedAt ??= now
      const t = still ? 1 : Math.min(1, (now - startedAt) / TURN_MS)
      const eased = easeInOut(t)
      progress = t === 1 ? stop : fromProgress + (stop - fromProgress) * eased
      center = alongGlobe(eased)
      draw()
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }

  function resize() {
    size = canvas.clientWidth
    const ratio = window.devicePixelRatio || 1
    canvas.width = canvas.height = Math.round(size * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    draw()
  }

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      cancelAnimationFrame(frame)
      progress = target
      canvas.setPointerCapture(event.pointerId)
      drag = {
        x: event.offsetX,
        y: event.offsetY,
        from: center,
        distance: 0,
      }
      draw()
    },
    listeners,
  )
  canvas.addEventListener(
    'pointermove',
    (event) => {
      if (!drag) return
      const x = event.offsetX - drag.x
      const y = event.offsetY - drag.y
      const degrees = 160 / size
      drag.distance = Math.max(drag.distance, Math.hypot(x, y))
      center = [
        drag.from[0] - x * degrees,
        Math.max(-75, Math.min(75, drag.from[1] + y * degrees)),
      ]
      draw()
    },
    listeners,
  )
  canvas.addEventListener(
    'pointercancel',
    () => {
      drag = undefined
    },
    listeners,
  )
  canvas.addEventListener(
    'pointerup',
    (event) => {
      const wasTap = drag && drag.distance < TAP_SLOP
      drag = undefined
      const place = projection.invert?.([event.offsetX, event.offsetY])
      if (!wasTap || !place) return
      const country = land.find(
        ({ code, ...shape }) =>
          positions.has(code) && geoContains(shape, place),
      )
      if (country) onCountry(country.code)
    },
    listeners,
  )

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  return {
    turnTo,
    setLand(next) {
      land = next
      draw()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      listeners.abort()
    },
  }
}
