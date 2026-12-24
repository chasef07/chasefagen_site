import type { CountryName } from '@/lib/countries'

export interface CountryPage {
  name: CountryName
  slug: string
  description: string
  highlights: string[]
}

type CountryPageDetails = Omit<CountryPage, 'slug'>

const countryPageDetailsBySlug = {
  israel: {
    name: 'Israel',
    description:
      'Gaza border farming, Jerusalem holidays, Tel Aviv, and the first month on the road.',
    highlights: [
      'Jerusalem',
      'Tel Aviv',
      'Gaza Border Farming',
      'Sukkot Celebration',
    ],
  },
  georgia: {
    name: 'Georgia',
    description:
      'Tbilisi, wine country, Prometheus Cave, and the Gudauri apartment bet.',
    highlights: ['Tbilisi', 'Georgian Wine', 'Mountain Monasteries'],
  },
  kenya: {
    name: 'Kenya',
    description:
      'Nairobi, Diani Beach, kite surfing, and the first real taste of East Africa.',
    highlights: ['Nairobi', 'Safari', 'Maasai Culture'],
  },
  tanzania: {
    name: 'Tanzania',
    description:
      'Serengeti safari, Ngorongoro, Tarangire, and hunting at dawn with the Hadza.',
    highlights: ['Zanzibar', 'Serengeti', 'Stone Town'],
  },
  rwanda: {
    name: 'Rwanda',
    description:
      'Kigali, Kivu Noir coffee, the genocide memorial, and meetings about business in Africa.',
    highlights: ['Kigali', 'Gorilla Trekking', 'Genocide Memorial'],
  },
  uae: {
    name: 'UAE',
    description:
      'Dubai layover, Burj Khalifa, Ski Dubai, and the consumption capital between trip legs.',
    highlights: ['Dubai', 'Abu Dhabi', 'Desert Safari'],
  },
  nepal: {
    name: 'Nepal',
    description:
      'Annapurna Circuit, Thorong La Pass, Kathmandu, Pokhara, and Himalayan pressure testing.',
    highlights: [
      'Annapurna Circuit',
      'Kathmandu',
      'Pokhara',
      'Himalayan Views',
    ],
  },
  thailand: {
    name: 'Thailand',
    description:
      'Koh Tao, Full Moon Party, Chiang Dao, Pai, Muay Thai, and the first Southeast Asia stretch.',
    highlights: [
      'Full Moon Party',
      'Muay Thai Training',
      'Chiang Dao',
      'Pai',
      'Koh Tao',
    ],
  },
  laos: {
    name: 'Laos',
    description:
      'Slow boat, Nong Khiaw, Vang Vieng, farm volunteering, and the Thakhek motorbike loop.',
    highlights: [
      'Slow Boat',
      'Luang Prabang',
      'Nong Khiaw',
      'Baci Ceremony',
      'Vang Vieng',
    ],
  },
  cambodia: {
    name: 'Cambodia',
    description:
      'Angkor Wat, Koh Rong, Kampot, Phnom Penh, and the heavier history under the backpacker route.',
    highlights: ['Angkor Wat', 'Siem Reap', 'Phnom Penh', 'Killing Fields'],
  },
  china: {
    name: 'China',
    description:
      'Chengdu pandas, Sichuan food, Zhangjiajie, tea houses, and big-city China.',
    highlights: ['Great Wall', 'Beijing', 'Shanghai'],
  },
  vietnam: {
    name: 'Vietnam',
    description:
      'A 4,000 km motorbike run through Ha Giang, Cao Bang, rice fields, caves, and coastal roads.',
    highlights: ['Hanoi', 'Ho Chi Minh City', 'Ha Long Bay', 'Hoi An'],
  },
  singapore: {
    name: 'Singapore',
    description:
      'Singapore efficiency, hawker food, Little India, and the Dubai comparison.',
    highlights: ['Marina Bay', 'Hawker Centers', 'Gardens by the Bay'],
  },
  philippines: {
    name: 'Philippines',
    description:
      'Siargao surfing, El Nido boats, Port Barton, Cebu waterfalls, and the honest Philippines critique.',
    highlights: ['Palawan', 'Cebu', 'Siargao', 'Island Hopping'],
  },
  indonesia: {
    name: 'Indonesia',
    description:
      'Bali, Uluwatu, Komodo, manta rays, whale sharks, and the business-from-a-laptop question.',
    highlights: ['Bali', 'Komodo', 'Yogyakarta', 'Raja Ampat'],
  },
  japan: {
    name: 'Japan',
    description:
      'Hokkaido, onsens, Sapporo, Japanese food, and a slower post-Asia reflection period.',
    highlights: ['Tokyo', 'Kyoto', 'Osaka', 'Mount Fuji'],
  },
  'costa-rica': {
    name: 'Costa Rica',
    description:
      'Puerto Viejo, Nosara, Santa Teresa, surf-town scoring, and building from Costa Rica.',
    highlights: ['Manuel Antonio', 'Monteverde', 'Surf Towns'],
  },
  panama: {
    name: 'Panama',
    description:
      'Bocas del Toro, Panama City, canal-country infrastructure, and the Caribbean work stop.',
    highlights: ['Panama City', 'San Blas Islands', 'Bocas del Toro'],
  },
  guatemala: {
    name: 'Guatemala',
    description:
      'Antigua, Lake Atitlan, El Paredon, Mayan cooking, temezcal, and volcano country.',
    highlights: ['Antigua', 'Lake Atitlan', 'Tikal', 'Semuc Champey'],
  },
  'el-salvador': {
    name: 'El Salvador',
    description:
      'El Tunco, Bitcoin Beach, pupusas, clean roads, and the strongest early surf-town score.',
    highlights: ['El Tunco', 'Bitcoin Beach', 'Surf Culture', 'Pupusas'],
  },
  netherlands: {
    name: 'Netherlands',
    description:
      'Rotterdam base, Netherlands flag on the map, and the start of the Euro summer chapter.',
    highlights: ['Rotterdam', 'Euro Summer', 'Dutch Design', 'Cycling Culture'],
  },
  belgium: {
    name: 'Belgium',
    description:
      'Ghent base, Belgium flag on the map, canal streets, and a Euro summer stop.',
    highlights: [
      'Ghent',
      'Euro Summer',
      'Canal Streets',
      'Flemish Architecture',
    ],
  },
  portugal: {
    name: 'Portugal',
    description:
      'Ericeira base, Portugal flag on the map, Atlantic surf, and a defining Euro summer stop.',
    highlights: [
      'Ericeira',
      'Atlantic Surf',
      'Euro Summer',
      'Portuguese Coast',
    ],
  },
  italy: {
    name: 'Italy',
    description:
      'Rome layover, the Colosseum, Trevi Fountain, and a brief first taste of Italy.',
    highlights: ['Rome', 'Colosseum', 'Trevi Fountain', 'Italian Food'],
  },
  switzerland: {
    name: 'Switzerland',
    description:
      'Interlaken base, Swiss Alps, mountain routes, and an Alpine Euro summer stop.',
    highlights: ['Swiss Alps', 'Mountain Towns', 'Euro Summer'],
  },
  montenegro: {
    name: 'Montenegro',
    description:
      'Kotor and Bečići on the Adriatic coast, before crossing into Bosnia and Herzegovina.',
    highlights: ['Kotor', 'Bečići', 'Bay of Kotor', 'Adriatic Coast'],
  },
  'bosnia-and-herzegovina': {
    name: 'Bosnia and Herzegovina',
    description:
      'Mostar base, the Old Bridge, Ottoman-era streets, and a first stop in Bosnia and Herzegovina.',
    highlights: ['Mostar', 'Old Bridge', 'Neretva River', 'Old Town'],
  },
  serbia: {
    name: 'Serbia',
    description:
      'Belgrade base, Serbia flag on the map, and the latest stop on the Balkan route.',
    highlights: ['Belgrade', 'Danube River', 'Sava River', 'Balkan Route'],
  },
} satisfies Record<string, CountryPageDetails>

export const countryPages: readonly CountryPage[] = Object.entries(
  countryPageDetailsBySlug,
).map(([slug, details]) => ({ slug, ...details }))

const countryPageBySlug = new Map(
  countryPages.map((country) => [country.slug, country]),
)

export function getCountryPage(slug: string): CountryPage | undefined {
  return countryPageBySlug.get(slug)
}
