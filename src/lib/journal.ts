import type { PublishedPost } from '@/content/blog/publication'
import {
  archivePath,
  monthSlug,
  parseBlogDate,
} from '@/content/blog/publication'

export type JournalMonth = {
  key: string
  year: number
  month: number
  label: string
  href: string
  posts: PublishedPost[]
}

type JournalYear = {
  year: number
  postCount: number
  months: JournalMonth[]
}

export type JournalEcho = {
  year: number
  post: PublishedPost
  offsetDays: number
}

const monthLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  timeZone: 'UTC',
})

function groupBy<K, T>(items: T[], keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>()
  for (const item of items) {
    const key = keyOf(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }
  return groups
}

export function buildJournalYears(postRecords: PublishedPost[]): JournalYear[] {
  const newestFirst = [...postRecords].sort(
    (left, right) =>
      parseBlogDate(right.date).getTime() - parseBlogDate(left.date).getTime(),
  )
  const months = [
    ...groupBy(newestFirst, (post) => {
      const date = parseBlogDate(post.date)
      return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
    }),
  ].map(([key, posts]): JournalMonth => {
    const date = parseBlogDate(posts[0].date)
    const year = date.getUTCFullYear()
    return {
      key,
      year,
      month: date.getUTCMonth(),
      label: monthLabel.format(date),
      href: archivePath(year, monthSlug(posts[0].date)),
      posts,
    }
  })

  return [...groupBy(months, (month) => month.year)].map(
    ([year, yearMonths]) => ({
      year,
      postCount: yearMonths.reduce(
        (count, month) => count + month.posts.length,
        0,
      ),
      months: yearMonths,
    }),
  )
}

export function findClosestEntriesByYear(
  today: Date,
  postRecords: PublishedPost[],
): JournalEcho[] {
  const postsByYear = groupBy(postRecords, (post) =>
    parseBlogDate(post.date).getUTCFullYear(),
  )

  return [...postsByYear.entries()]
    .sort(([left], [right]) => right - left)
    .map(([year, yearPosts]) => {
      const target = Date.UTC(year, today.getUTCMonth(), today.getUTCDate())
      const candidates = yearPosts
        .map((post) => {
          const offsetDays = Math.round(
            (parseBlogDate(post.date).getTime() - target) / 86_400_000,
          )
          return { year, post, offsetDays }
        })
        .sort(
          (left, right) =>
            Math.abs(left.offsetDays) - Math.abs(right.offsetDays),
        )

      return candidates[0]
    })
}
