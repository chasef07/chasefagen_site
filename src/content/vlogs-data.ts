import type { CountryName } from '@/lib/countries'

export interface Vlog {
  id: string
  title: string
  countries: CountryName[]
  /** Where it was filmed, when that is not simply the country. */
  place?: string
  description: string
  youtubeId: string
}

export const vlogsData: Vlog[] = [
  {
    id: 'exploring-the-balkans-2026',
    title: 'Exploring the Balkans 2026: The coastline, the cities, the feeling',
    place: 'Balkans',
    countries: ['Montenegro', 'Bosnia and Herzegovina', 'Serbia'],
    description: 'Exploring the coastline and cities of the Balkans in 2026.',
    youtubeId: '625Bw0Dgm60',
  },
  {
    id: 'hiking-bernese-oberland',
    title: 'Hiking Bernese Oberland',
    countries: ['Switzerland'],
    description:
      'Chase and Rachel hike through the Bernese Oberland in the Swiss Alps.',
    youtubeId: 'sA1xmOx9FQ8',
  },
  {
    id: 'acuity-health-ericeira-documentary',
    title: 'Acuity Health Documentary, Ericeira Portugal July 2026',
    countries: ['Portugal'],
    description:
      'A look inside Acuity Health in Ericeira, Portugal, filmed in July 2026.',
    youtubeId: 'EP8Q5LVvc0Y',
  },
  {
    id: 'new-travel-vlog',
    title: 'El Paredón, Guatemala: The Ultimate Backpacker & Surf Guide',
    countries: ['Guatemala'],
    description:
      'A guide to El Paredon covering surf, backpacker scene, and what it is actually like on the ground.',
    youtubeId: 'NhrfjwvY9EQ',
  },
  {
    id: 'thailand-party',
    title: 'The Most Obnoxious Party Vlog',
    countries: ['Thailand'],
    description:
      'An over-the-top party experience in Thailand with full moon festivities',
    youtubeId: 'dcW9QpgzUTo',
  },
  {
    id: 'nepal-culture',
    title: 'Uncovering the Beautiful Culture and Landscapes',
    countries: ['Nepal'],
    description:
      'Exploring the beautiful culture and landscapes of the Himalayas',
    youtubeId: 'e9ws9xys6t0',
  },
  {
    id: 'tanzania-safari',
    title: 'Serengeti Safari Supershow',
    countries: ['Tanzania'],
    description: 'An incredible safari experience in the Serengeti',
    youtubeId: 'C_ghKFgvhn4',
  },
  {
    id: 'tanzania-hadza',
    title: 'Hunting with the Hadza Tribe',
    countries: ['Tanzania'],
    description:
      'A unique cultural experience hunting with the traditional Hadza tribe',
    youtubeId: '_m29wjDWzBM',
  },
  {
    id: 'georgia-investment',
    title: 'Investing in Gudauri',
    countries: ['Georgia'],
    description:
      "Exploring Georgia's emerging ski destination and investment opportunities",
    youtubeId: 'GMkeFlztJ5Q',
  },
  {
    id: 'israel-conflict',
    title: 'Surviving the Largest Intercontinental Missile Attack',
    countries: ['Israel'],
    description:
      'A firsthand account of surviving a historic missile attack in Israel',
    youtubeId: 'G3cQy-4Sr9M',
  },
]
