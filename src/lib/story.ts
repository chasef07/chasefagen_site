import { parseBlogDate, type PublishedPost } from '@/content/blog/publication'
import type { Moment, Theme } from '@/content/story'
import {
  countryPages,
  journeyRoute,
  type JourneyStop,
} from '@/content/world-journey'
import { getCountry, type Country, type CountryName } from '@/lib/countries'
import { formatDate } from '@/lib/dates'

export type StoryStop = {
  country: CountryName
  code: string
  coordinates: [longitude: number, latitude: number]
}

export type StoryMoment = {
  url: string
  heading: string
  place: string
  country: string
  date: string
  entryNumber: number
  isLatest: boolean
  photo?: { src: string; alt: string; position?: string }
  /** Where on the route this happened, as an index into the stops. */
  stop: number
}

export type StoryTheme = {
  question: string
  moments: {
    url: string
    quote: string
    place: string
    country: string
    date: string
  }[]
}

export type StoryCountry = {
  name: CountryName
  code: string
  href?: string
  entries: { url: string; title: string; date: string }[]
}

const plainText = (text: string) =>
  text.replaceAll('**', '').replace(/\s+/g, ' ')

function findQuotedPost(
  posts: PublishedPost[],
  { entry, quote }: Pick<Moment, 'entry' | 'quote'>,
): PublishedPost {
  const post = posts.find(({ url }) => url === entry)
  if (!post) throw new Error(`Story entry not found: ${entry}`)
  if (!plainText(post.content).includes(quote)) {
    throw new Error(`Story quote is not word for word in ${entry}: ${quote}`)
  }
  return post
}

/** Stops named after a place in the USA end in its name: "Florida, USA". */
function isIn(country: CountryName, { name }: JourneyStop) {
  return name === country || name.endsWith(`, ${country}`)
}

type Visit = { country: Country; post: PublishedPost }

/** Every entry's country in the order visited, after any others it tells about. */
function buildVisits(
  oldestFirst: PublishedPost[],
  moments: readonly Moment[],
): Visit[] {
  return oldestFirst.flatMap((post) =>
    [
      ...moments
        .filter(({ entry }) => entry === post.url)
        .map(({ at }) => at?.country),
      post.country,
    ]
      .map(getCountry)
      .filter((country) => country !== undefined)
      .map((country) => ({ country, post })),
  )
}

/** One stop each time the country changes. */
function buildStops(visits: Visit[]) {
  const stops: (StoryStop & { entryNumber: number })[] = []
  for (const { country, post } of visits) {
    if (stops.at(-1)?.country === country.name) continue
    const place = journeyRoute.find((stop) => isIn(country.name, stop))
    if (!place) continue
    const [latitude, longitude] = place.coordinates
    stops.push({
      country: country.name,
      code: country.code,
      coordinates: [longitude, latitude],
      entryNumber: post.entryNumber,
    })
  }
  return stops
}

const datedTitle =
  /^(?:\w+day,? \w+ \d{1,2}(?:st|nd|rd|th),?(?: \d{4},)?|\w+ \d{1,2}(?:st|nd|rd|th) \d{4},) /

/** Early entries are titled by date and place; the date is already beside them. */
export function shortTitle(title: string) {
  const [, ownTitle] = title.split(' - ')
  if (!datedTitle.test(title)) return title
  return ownTitle ?? title.replace(datedTitle, '').split(',')[0]
}

function buildCountries(visits: Visit[]): StoryCountry[] {
  const countries = new Map<CountryName, StoryCountry>()
  for (const { country, post } of visits) {
    const page = countryPages.find(({ name }) => name === country.name)
    const group = countries.get(country.name) ?? {
      name: country.name,
      code: country.code,
      href: page && `/countries/${page.slug}`,
      entries: [],
    }
    group.entries.push({
      url: post.url,
      title: shortTitle(post.title),
      date: formatDate(post.date, 'shortYear'),
    })
    countries.set(country.name, group)
  }
  return [...countries.values()]
}

export function buildStory(
  posts: PublishedPost[],
  momentRecords: readonly Moment[],
  themeRecords: readonly Theme[],
) {
  const oldestFirst = [...posts].sort(
    (left, right) => left.entryNumber - right.entryNumber,
  )
  const latest = oldestFirst.at(-1)
  const visits = buildVisits(oldestFirst, momentRecords)
  const stops = buildStops(visits)
  const countries = buildCountries(visits)

  function toMoment(
    post: PublishedPost,
    heading: string,
    { photo, at }: Pick<Moment, 'photo' | 'at'>,
  ): StoryMoment {
    const country = at?.country ?? post.country ?? ''
    const image = photo === undefined ? undefined : post.images[photo]
    if (photo !== undefined && !image) {
      throw new Error(`Story photo ${photo} not found in ${post.url}`)
    }
    return {
      url: post.url,
      heading,
      place: at?.place ?? post.location,
      country,
      date: formatDate(post.date, 'long'),
      entryNumber: post.entryNumber,
      isLatest: post === latest,
      photo: image && {
        src: image.src,
        alt: image.alt,
        position: image.imagePosition,
      },
      stop: Math.max(
        0,
        stops.findLastIndex(
          (stop) =>
            stop.entryNumber <= post.entryNumber && stop.country === country,
        ),
      ),
    }
  }

  const moments = momentRecords.map((record) =>
    toMoment(findQuotedPost(posts, record), record.quote, record),
  )
  // A new entry or country shows up by its title until someone picks a quote.
  const untold = [
    latest,
    ...countries
      .filter(({ name }) => !moments.some(({ country }) => country === name))
      .map(({ entries }) => posts.find(({ url }) => url === entries[0].url)),
  ]
  for (const post of untold) {
    if (!post || moments.some(({ url }) => url === post.url)) continue
    const photo = post.images.length > 0 ? 0 : undefined
    moments.push(toMoment(post, shortTitle(post.title), { photo }))
  }
  moments.sort((left, right) => left.entryNumber - right.entryNumber)

  const themes = themeRecords.map(({ question, moments }): StoryTheme => ({
    question,
    moments: moments
      .map((record) => ({ record, post: findQuotedPost(posts, record) }))
      .sort(
        (left, right) =>
          parseBlogDate(left.post.date).getTime() -
          parseBlogDate(right.post.date).getTime(),
      )
      .map(({ record, post }) => ({
        url: post.url,
        quote: record.quote,
        place: post.location,
        country: post.country ?? '',
        date: formatDate(post.date, 'long'),
      })),
  }))

  return {
    moments,
    themes,
    stops: stops.map(({ country, code, coordinates }): StoryStop => ({
      country,
      code,
      coordinates,
    })),
    countries,
  }
}
