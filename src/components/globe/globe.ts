import {
  geoContains,
  geoDistance,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from 'd3-geo'

import type { StoryStop } from '@/lib/story'

type Coordinates = StoryStop['coordinates']

export type Land = {
  code: string
  type: 'MultiPolygon'
  coordinates: Coordinates[][][]
}[]

/** The view between two stops on the route. `share` runs from 0 to 1. */
export type Leg = { from: number; to: number; share: number }

export type Globe = {
  /** Follows the posts: call it with each step of a swipe. */
  show: (leg: Leg) => void
  /** Turns straight to a stop, however far away it is. */
  flyTo: (stop: number) => void
  zoomTo: (zoom: number) => void
  setLand: (land: Land) => void
  destroy: () => void
}

type View = { center: Coordinates; progress: number }

export const MIN_ZOOM = 1
export const MAX_ZOOM = 6

const FLIGHT_MS = 1300
const EASE_MS = 120
const TAP_SLOP = 6
/** How far outside a flag, and from a country's spot, a tap still counts. */
const FLAG_REACH = 8
const SPOT_REACH = 22
const GLOBE_SHARE = 0.47
/** Flags disappear just before the edge, where they would hang in the air. */
const VISIBLE_RADIANS = 1.45
const FLAG_RATIO = 4 / 3

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2

/** Draws the route on a canvas and keeps one flag element on each country visited. */
export function createGlobe({
  canvas,
  flags,
  stops,
  start,
  flagShare = 1 / 8.5,
  onCountry,
  onZoom,
  onTouch,
}: {
  canvas: HTMLCanvasElement
  flags: HTMLElement
  stops: StoryStop[]
  start: number
  /** How wide the current flag is, as a share of the globe. */
  flagShare?: number
  onCountry: (code: string) => void
  onZoom: (zoom: number) => void
  onTouch: () => void
}): Globe {
  const context = canvas.getContext('2d')!
  const projection = geoOrthographic().clipAngle(90).precision(0.4)
  const path = geoPath(projection, context)
  const flagElements = [...flags.children] as HTMLElement[]
  const positions = new Map(
    stops.map(({ code, coordinates }) => [code, coordinates]),
  )
  const listeners = new AbortController()
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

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
  let lastFrame = 0
  /** Where the story is. Position 2.5 is halfway from the third to the fourth stop. */
  let view = viewOf(start)
  /** How far the reader has dragged the globe away from the story. */
  let offset: Coordinates = [0, 0]
  let isReturning = false
  let flight:
    { from: View; to: number; startedAt: number; share: number } | undefined
  let zoom = MIN_ZOOM
  let zoomTarget = MIN_ZOOM
  /** Pulls back in the middle of a leg, so a close-up never races over the sea. */
  let pullBack = 0
  /** Where each flag was last drawn, the current one first. */
  let shownFlags: {
    code: string
    x: number
    y: number
    top: number
    width: number
  }[] = []

  function viewOf(stop: number): View {
    return { center: stops[stop].coordinates, progress: stop }
  }

  function between(from: View, to: View, share: number): View {
    if (share === 0) return from
    if (share === 1) return to
    return {
      center: geoInterpolate(from.center, to.center)(share),
      progress: from.progress + (to.progress - from.progress) * share,
    }
  }

  function pullBackFor(from: View, to: View, share: number) {
    const distance = Math.min(1, geoDistance(from.center, to.center))
    return Math.sin(Math.PI * share) * distance
  }

  const center = (): Coordinates => [
    view.center[0] + offset[0],
    clamp(view.center[1] + offset[1], -85, 85),
  ]

  function draw() {
    if (size === 0) return
    const [longitude, latitude] = center()
    const radius = size * GLOBE_SHARE
    projection
      .translate([size / 2, size / 2])
      .scale(radius * zoom ** (1 - pullBack))
      .rotate([-longitude, -latitude])
      .clipExtent([
        [0, 0],
        [size, size],
      ])
    context.clearRect(0, 0, size, size)
    context.save()
    // Zoomed in, the globe's edge becomes a round window onto the map.
    context.beginPath()
    context.arc(size / 2, size / 2, radius, 0, 2 * Math.PI)
    context.clip()
    context.fillStyle = colors.sea
    context.fillRect(0, 0, size, size)

    const reached = Math.floor(view.progress)
    const visited = new Set(stops.slice(0, reached + 1).map(({ code }) => code))
    context.strokeStyle = colors.border
    context.lineWidth = 0.7
    for (const country of land) {
      context.beginPath()
      path(country)
      context.fillStyle = visited.has(country.code)
        ? colors.visited
        : colors.land
      context.fill()
      context.stroke()
    }

    const route = stops
      .slice(0, reached + 1)
      .map(({ coordinates }) => coordinates)
    if (view.progress > reached) {
      route.push(
        geoInterpolate(
          stops[reached].coordinates,
          stops[reached + 1].coordinates,
        )(view.progress - reached),
      )
    }
    context.beginPath()
    path({ type: 'LineString', coordinates: route })
    context.strokeStyle = colors.route
    context.lineWidth = 2.2
    context.lineJoin = 'round'
    context.stroke()
    context.restore()

    placeFlags(visited, stops[Math.round(view.progress)].code, radius)
  }

  function placeFlags(visited: Set<string>, current: string, radius: number) {
    const middle = center()
    context.strokeStyle = colors.ink
    shownFlags = []
    for (const element of flagElements) {
      const code = element.dataset.code!
      const position = positions.get(code)!
      const [x, y] = projection(position) ?? [Infinity, Infinity]
      element.hidden =
        !visited.has(code) ||
        geoDistance(position, middle) > VISIBLE_RADIANS ||
        Math.hypot(x - size / 2, y - size / 2) > radius
      if (element.hidden) continue

      const isCurrent = code === current
      const width = size * (isCurrent ? flagShare : 1 / 26)
      const top = y - width * 1.25
      context.lineWidth = isCurrent ? 2.5 : 1.3
      context.beginPath()
      context.moveTo(x, y)
      context.lineTo(x, top)
      context.stroke()
      shownFlags[isCurrent ? 'unshift' : 'push']({ code, x, y, top, width })
      element.style.fontSize = `${width / FLAG_RATIO}px`
      element.style.zIndex = isCurrent ? '1' : '0'
      element.style.transform = `translate(${x}px, ${top}px)`
    }
  }

  /** The country a tap is for: its flag, its land, or a spot close by. */
  function countryAt(x: number, y: number) {
    const flag = shownFlags.find(
      ({ x: left, top, width }) =>
        x > left - FLAG_REACH &&
        x < left + width + FLAG_REACH &&
        y > top - FLAG_REACH &&
        y < top + width / FLAG_RATIO + FLAG_REACH,
    )
    if (flag) return flag.code

    const place = projection.invert?.([x, y])
    const country =
      place &&
      land.find(
        ({ code, type, coordinates }) =>
          positions.has(code) && geoContains({ type, coordinates }, place),
      )
    if (country) return country.code

    const distanceTo = (spot: { x: number; y: number }) =>
      Math.hypot(spot.x - x, spot.y - y)
    const [nearest] = [...shownFlags].sort(
      (left, right) => distanceTo(left) - distanceTo(right),
    )
    return nearest && distanceTo(nearest) < SPOT_REACH
      ? nearest.code
      : undefined
  }

  function tick(now: number) {
    const elapsed = lastFrame ? now - lastFrame : 0
    lastFrame = now
    const remaining = reducedMotion.matches ? 0 : Math.exp(-elapsed / EASE_MS)

    if (flight) {
      flight.startedAt ||= now
      flight.share = reducedMotion.matches
        ? 1
        : Math.min(1, (now - flight.startedAt) / FLIGHT_MS)
      const to = viewOf(flight.to)
      const share = easeInOut(flight.share)
      view = between(flight.from, to, share)
      pullBack = pullBackFor(flight.from, to, share)
      if (flight.share === 1) flight = undefined
    }

    zoom = zoomTarget + (zoom - zoomTarget) * remaining
    if (Math.abs(zoom - zoomTarget) < 0.005) zoom = zoomTarget

    if (isReturning) {
      offset = [offset[0] * remaining, offset[1] * remaining]
      if (Math.hypot(...offset) < 0.05) {
        offset = [0, 0]
        isReturning = false
      }
    }

    draw()
    if (flight || isReturning || zoom !== zoomTarget) {
      frame = requestAnimationFrame(tick)
    } else {
      frame = 0
      lastFrame = 0
    }
  }

  function animate() {
    if (!frame) frame = requestAnimationFrame(tick)
  }

  /** Lets go of a dragged globe so that it turns back to the story. */
  function returnToStory() {
    // A globe spun past the date line comes back the short way.
    offset = [((((offset[0] + 180) % 360) + 360) % 360) - 180, offset[1]]
    isReturning = true
    animate()
  }

  function setZoom(next: number) {
    zoomTarget = clamp(next, MIN_ZOOM, MAX_ZOOM)
    canvas.style.touchAction = zoomTarget > MIN_ZOOM ? 'none' : ''
    onZoom(zoomTarget)
    animate()
  }

  function resize() {
    size = canvas.clientWidth
    const ratio = window.devicePixelRatio || 1
    canvas.width = canvas.height = Math.round(size * ratio)
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    draw()
  }

  const pointers = new Map<number, [x: number, y: number]>()
  let travelled = 0
  let pinchDistance = 0

  function spread() {
    const [first, second] = [...pointers.values()]
    return Math.hypot(first[0] - second[0], first[1] - second[1])
  }

  canvas.addEventListener(
    'pointerdown',
    (event) => {
      onTouch()
      isReturning = false
      if (pointers.size === 0) travelled = 0
      pointers.set(event.pointerId, [event.offsetX, event.offsetY])
      canvas.setPointerCapture(event.pointerId)
      if (pointers.size === 2) pinchDistance = spread()
    },
    listeners,
  )
  canvas.addEventListener(
    'pointermove',
    (event) => {
      const last = pointers.get(event.pointerId)
      if (!last) return
      const [x, y] = [event.offsetX - last[0], event.offsetY - last[1]]
      pointers.set(event.pointerId, [event.offsetX, event.offsetY])
      travelled += Math.hypot(x, y)

      if (pointers.size === 2) {
        const distance = spread()
        setZoom((zoomTarget * distance) / pinchDistance)
        pinchDistance = distance
        return
      }
      const degrees = 120 / (size * zoom)
      offset = [
        offset[0] - x * degrees,
        clamp(view.center[1] + offset[1] + y * degrees, -75, 75) -
          view.center[1],
      ]
      draw()
    },
    listeners,
  )
  canvas.addEventListener(
    'pointerup',
    (event) => {
      const wasTap = pointers.size === 1 && travelled < TAP_SLOP
      pointers.delete(event.pointerId)
      if (!wasTap) return
      const code = countryAt(event.offsetX, event.offsetY)
      if (code) onCountry(code)
    },
    listeners,
  )
  canvas.addEventListener(
    'pointercancel',
    (event) => pointers.delete(event.pointerId),
    listeners,
  )
  canvas.addEventListener(
    'wheel',
    (event) => {
      // Browsers report a trackpad pinch as a wheel with Ctrl held. A plain
      // wheel still scrolls the page.
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      onTouch()
      setZoom(zoomTarget * Math.exp(-clamp(event.deltaY, -50, 50) / 100))
    },
    { signal: listeners.signal, passive: false },
  )

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  // A zoomed globe takes every swipe, so it must not wait for the reader
  // further down the page.
  const visibility = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && zoomTarget > MIN_ZOOM) setZoom(MIN_ZOOM)
  })
  visibility.observe(canvas)

  return {
    show({ from, to, share }) {
      if (flight && share === 0 && flight.to === from) return
      const next = between(viewOf(from), viewOf(to), share)
      // Most scrolling stays within one stop, where there is nothing to redraw.
      const isSettled = !flight && !offset[0] && !offset[1]
      if (isSettled && next.progress === view.progress) return
      flight = undefined
      view = next
      pullBack = pullBackFor(viewOf(from), viewOf(to), share)
      if (offset[0] || offset[1]) returnToStory()
      animate()
    },
    flyTo(stop) {
      flight = { from: view, to: stop, startedAt: 0, share: 0 }
      returnToStory()
    },
    zoomTo: setZoom,
    setLand(next) {
      land = next
      draw()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      visibility.disconnect()
      listeners.abort()
    },
  }
}
