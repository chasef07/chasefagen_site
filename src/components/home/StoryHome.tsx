'use client'

import { useRef, useState } from 'react'

import { CountryWall } from '@/components/home/CountryWall'
import { FollowTheStory } from '@/components/home/FollowTheStory'
import { ThenAndNow } from '@/components/home/ThenAndNow'
import type {
  StoryCountry,
  StoryMoment,
  StoryStop,
  StoryTheme,
} from '@/lib/story'

export function StoryHome({
  moments,
  stops,
  themes,
  countries,
  entryCount,
}: {
  moments: StoryMoment[]
  stops: StoryStop[]
  themes: StoryTheme[]
  countries: StoryCountry[]
  entryCount: number
}) {
  const wall = useRef<HTMLElement>(null)
  const [selectedCode, setSelectedCode] = useState(stops.at(-1)?.code)

  function openCountry(code: string) {
    if (!countries.some((country) => country.code === code)) return
    setSelectedCode(code)
    wall.current?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    })
  }

  return (
    <>
      <FollowTheStory
        moments={moments}
        stops={stops}
        entryCount={entryCount}
        onCountry={openCountry}
      />
      <ThenAndNow themes={themes} />
      <CountryWall
        ref={wall}
        countries={countries}
        selectedCode={selectedCode}
        onSelect={setSelectedCode}
      />
    </>
  )
}
