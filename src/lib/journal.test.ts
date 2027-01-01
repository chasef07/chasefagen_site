import { describe, expect, test } from 'bun:test'

import { getPostsForCountry, posts } from '@/content/blog/publication'
import { countryPages } from '@/content/country-pages'
import { findClosestEntriesByYear } from './journal'
import { getCountryCode } from './countries'

describe('Journal chronology', () => {
  test('finds the nearest entry to today in each journal year', () => {
    const echoes = findClosestEntriesByYear(
      new Date('2026-07-30T12:00:00Z'),
      posts.filter((post) => Number(post.year) <= 2026),
    )

    expect(echoes.map(({ year }) => year)).toEqual([2026, 2025, 2024])
    expect(echoes[0].post.date).toBe('2026-08-01')
    expect(echoes[0].offsetDays).toBe(2)
    expect(echoes[1].post.date).toBe('2025-08-02')
    expect(echoes[1].offsetDays).toBe(3)
  })

  test('lists every Cambodia and China entry on its country page', () => {
    for (const country of ['Cambodia', 'China']) {
      const located = posts.filter((post) => post.location.endsWith(country))

      expect(located.length).toBeGreaterThan(0)
      expect(getPostsForCountry(country)).toEqual(located)
    }
  })

  test('uses ISO codes for the current European route', () => {
    expect(getCountryCode('Italy')).toBe('IT')
    expect(getCountryCode('Switzerland')).toBe('CH')
    expect(getCountryCode('Montenegro')).toBe('ME')
    expect(getCountryCode('Bosnia and Herzegovina')).toBe('BA')
    expect(getCountryCode('Serbia')).toBe('RS')
  })

  test('covers every country displayed by the journal', () => {
    const countries = new Set([
      ...posts.map((post) => post.country),
      ...countryPages.map((country) => country.name),
    ])

    expect(
      [...countries].filter((country) => !getCountryCode(country)),
    ).toEqual([])
  })
})
