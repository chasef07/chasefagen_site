'use client'

import { useEffect, useRef } from 'react'

import type { Globe } from '@/components/globe/globe'
import { StoryGlobe } from '@/components/globe/StoryGlobe'
import type { StoryStop } from '@/lib/story'

/** A small globe that opens one stop back and turns to the end of the route. */
export function HeaderGlobe({ route }: { route: StoryStop[] }) {
  const globe = useRef<Globe>(null)
  const last = route.length - 1

  useEffect(() => {
    if (last > 0) globe.current?.flyTo(last)
  }, [route, last])

  return (
    <StoryGlobe
      ref={globe}
      stops={route}
      start={Math.max(0, last - 1)}
      isSmall
      label={`Globe turned to ${route[last].country}, with the route up to here`}
      className="col-start-2 row-start-2 shrink-0 sm:w-60"
    />
  )
}
