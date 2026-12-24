import { describe, expect, test } from 'bun:test'

import { posts } from '@/content/blog/publication'
import { moments, themes } from '@/content/story'
import { countryPages } from '@/content/world-journey'
import type { CountryName } from '@/lib/countries'
import { buildStory, shortTitle } from '@/lib/story'

const story = buildStory(posts, moments, themes)

describe('the home page story', () => {
  test('ends on the latest entry', () => {
    expect(story.moments.at(-1)).toMatchObject({
      url: posts[0].url,
      isLatest: true,
    })
    expect(story.moments.filter(({ isLatest }) => isLatest)).toHaveLength(1)
  })

  test('tells a story from every country, in the order written', () => {
    const told = new Set(story.moments.map(({ country }) => country))
    expect(story.countries.filter(({ name }) => !told.has(name))).toEqual([])

    const order = story.moments.map(({ entryNumber }) => entryNumber)
    expect(order).toEqual([...order].sort((left, right) => left - right))
  })

  test('falls back to titles for the latest entry and untold countries', () => {
    const uncurated = buildStory(posts, moments.slice(0, 1), [])
    expect(uncurated.moments[0].heading).toBe(moments[0].quote)
    expect(uncurated.moments.at(-1)?.heading).toBe(posts[0].title)
    expect(new Set(uncurated.moments.map(({ country }) => country)).size).toBe(
      uncurated.countries.length,
    )
  })

  test('covers every country page, and home', () => {
    expect(story.countries.map(({ name }) => name).sort()).toEqual(
      [...countryPages.map(({ name }) => name), 'USA'].sort() as CountryName[],
    )
  })

  test('rejects a quote that is not in the entry', () => {
    const changed = { ...moments[0], quote: `${moments[0].quote} Truly.` }
    expect(() => buildStory(posts, [changed], [])).toThrow('word for word')
  })

  test('puts every entry on the wall under its own country', () => {
    for (const post of posts.filter(({ country }) => country)) {
      const country = story.countries.find(({ name }) => name === post.country)
      expect(
        country?.entries.filter(({ url }) => url === post.url),
      ).toHaveLength(1)
    }
  })

  test('has a place on the globe for every country on the wall', () => {
    const onGlobe = new Set(story.stops.map(({ country }) => country))
    expect(story.countries.filter(({ name }) => !onGlobe.has(name))).toEqual([])
  })

  test('turns the globe to the country each moment was written in', () => {
    for (const moment of story.moments) {
      expect(story.stops[moment.stop].country).toBe(
        moment.country as (typeof story.stops)[number]['country'],
      )
    }
  })

  test('shortens titles that only repeat the date and place', () => {
    expect(shortTitle('January 27th 2025, Nong Khiaw, Laos')).toBe('Nong Khiaw')
    expect(shortTitle('Wednesday, July 9th, Tokyo, Japan')).toBe('Tokyo')
    expect(shortTitle('Saturday November 9th 2024, Moshi, Tanzania')).toBe(
      'Moshi',
    )
    expect(shortTitle('March 6th 2025, Koh Rong, Cambodia - Best Day')).toBe(
      'Best Day',
    )
    expect(shortTitle('Ha Giang Loop - RATED')).toBe('Ha Giang Loop - RATED')
    expect(shortTitle('October 7th Anniversary')).toBe(
      'October 7th Anniversary',
    )
    expect(shortTitle('Approaching 26')).toBe('Approaching 26')
  })
})
