import type { PublishedPost } from '@/content/blog/publication'
import { parseBlogDate } from '@/content/blog/publication'

export type JournalEcho = {
  year: number
  post: PublishedPost
  offsetDays: number
}

export function findClosestEntriesByYear(
  today: Date,
  postRecords: PublishedPost[],
): JournalEcho[] {
  const postsByYear = Map.groupBy(postRecords, (post) =>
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
