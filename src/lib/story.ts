import {
  parseBlogDate,
  posts as publishedPosts,
  type PublishedPost,
} from '@/content/blog/publication'
import {
  moments as pickedMoments,
  themes as pickedThemes,
  type Moment,
  type Theme,
} from '@/content/story'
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

/** One stay in a country, from arriving to moving on. */
export type StoryLeg = {
  /** Used in links: "usa" is the first stay in the USA and "usa-2" the second. */
  id: string
  country: CountryName
  code: string
  href?: string
  /** Where on the route this is, as an index into the stops. */
  stop: number
  /** Oldest first. */
  posts: PublishedPost[]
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

function countryPath(country: CountryName) {
  const page = countryPages.find(({ name }) => name === country)
  return page && `/countries/${page.slug}`
}

/** One leg, and one stop on the globe, each time the country changes. */
function buildRoute(visits: Visit[]) {
  const legs: StoryLeg[] = []
  const stops: StoryStop[] = []
  for (const { country, post } of visits) {
    const current = legs.at(-1)
    if (current?.country === country.name) {
      current.posts.push(post)
      continue
    }
    const place = journeyRoute.find((stop) => isIn(country.name, stop))
    if (place) {
      const [latitude, longitude] = place.coordinates
      stops.push({
        country: country.name,
        code: country.code,
        coordinates: [longitude, latitude],
      })
    }
    const slug = country.name.toLowerCase().replaceAll(' ', '-')
    const stay = legs.filter((leg) => leg.country === country.name).length + 1
    legs.push({
      id: stay === 1 ? slug : `${slug}-${stay}`,
      country: country.name,
      code: country.code,
      href: countryPath(country.name),
      stop: Math.max(0, stops.length - 1),
      posts: [post],
    })
  }
  return { legs, stops }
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
    const group = countries.get(country.name) ?? {
      name: country.name,
      code: country.code,
      href: countryPath(country.name),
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
  const { legs, stops } = buildRoute(visits)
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
      stop:
        legs.find((leg) => leg.country === country && leg.posts.includes(post))
          ?.stop ?? 0,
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
    stops,
    legs,
    countries,
  }
}

export const story = buildStory(publishedPosts, pickedMoments, pickedThemes)

/** The route up to and including one leg, for a globe that ends there. */
function routeTo(leg?: StoryLeg): StoryStop[] {
  return leg ? story.stops.slice(0, leg.stop + 1) : []
}

export const routeToPost = (post: PublishedPost) =>
  routeTo(story.legs.findLast(({ posts }) => posts.includes(post)))

export const routeToCountry = (country: string) =>
  routeTo(story.legs.findLast((leg) => leg.country === country))
