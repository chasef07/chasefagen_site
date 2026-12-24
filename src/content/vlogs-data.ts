import type { CountryName } from '@/lib/countries'

export interface Vlog {
  id: string
  title: string
  country: string
  /** For a video about more than one country. */
  countries?: CountryName[]
  description: string
  youtubeId: string
}

export const vlogsData: Vlog[] = [
  {
    id: 'exploring-the-balkans-2026',
    title: 'Exploring the Balkans 2026: The coastline, the cities, the feeling',
    country: 'Balkans',
    countries: ['Montenegro', 'Bosnia and Herzegovina', 'Serbia'],
    description: 'Exploring the coastline and cities of the Balkans in 2026.',
    youtubeId: '625Bw0Dgm60',
  },
  {
    id: 'hiking-bernese-oberland',
    title: 'Hiking Bernese Oberland',
    country: 'Switzerland',
    description:
      'Chase and Rachel hike through the Bernese Oberland in the Swiss Alps.',
    youtubeId: 'sA1xmOx9FQ8',
  },
  {
    id: 'acuity-health-ericeira-documentary',
    title: 'Acuity Health Documentary, Ericeira Portugal July 2026',
    country: 'Portugal',
    description:
      'A look inside Acuity Health in Ericeira, Portugal, filmed in July 2026.',
    youtubeId: 'EP8Q5LVvc0Y',
  },
  {
    id: 'new-travel-vlog',
    title: 'El Paredón, Guatemala: The Ultimate Backpacker & Surf Guide',
    country: 'Guatemala',
    description:
      'A guide to El Paredon covering surf, backpacker scene, and what it is actually like on the ground.',
    youtubeId: 'NhrfjwvY9EQ',
  },
  {
    id: 'thailand-party',
    title: 'The Most Obnoxious Party Vlog',
    country: 'Thailand',
    description:
      'An over-the-top party experience in Thailand with full moon festivities',
    youtubeId: 'dcW9QpgzUTo',
  },
  {
    id: 'nepal-culture',
    title: 'Uncovering the Beautiful Culture and Landscapes',
    country: 'Nepal',
    description:
      'Exploring the beautiful culture and landscapes of the Himalayas',
    youtubeId: 'e9ws9xys6t0',
  },
  {
    id: 'tanzania-safari',
    title: 'Serengeti Safari Supershow',
    country: 'Tanzania',
    description: 'An incredible safari experience in the Serengeti',
    youtubeId: 'C_ghKFgvhn4',
  },
  {
    id: 'tanzania-hadza',
    title: 'Hunting with the Hadza Tribe',
    country: 'Tanzania',
    description:
      'A unique cultural experience hunting with the traditional Hadza tribe',
    youtubeId: '_m29wjDWzBM',
  },
  {
    id: 'georgia-investment',
    title: 'Investing in Gudauri',
    country: 'Georgia',
    description:
      "Exploring Georgia's emerging ski destination and investment opportunities",
    youtubeId: 'GMkeFlztJ5Q',
  },
  {
    id: 'israel-conflict',
    title: 'Surviving the Largest Intercontinental Missile Attack',
    country: 'Israel',
    description:
      'A firsthand account of surviving a historic missile attack in Israel',
    youtubeId: 'G3cQy-4Sr9M',
  },
]
