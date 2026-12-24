import { CountryFlag } from '@/components/journal/CountryFlag'
import { IntentLink } from '@/components/journal/IntentLink'
import type { PublishedPost } from '@/content/blog/publication'
import { formatDate } from '@/lib/dates'

export function EntryList({
  posts,
  dateFormat = 'shortYear',
  showFlags = true,
}: {
  posts: PublishedPost[]
  dateFormat?: 'short' | 'shortYear'
  /** Leave flags out where every entry is from one country. */
  showFlags?: boolean
}) {
  return (
    <ol className="border-t border-ink">
      {posts.map((post) => (
        <li key={post.id} className="border-b border-rule">
          <IntentLink
            href={post.url}
            className="group grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-[6.5rem_minmax(0,13rem)_minmax(0,1fr)_2rem] sm:items-center sm:gap-x-5"
          >
            <span className="flex min-w-0 gap-2 text-sm text-ink-soft sm:contents">
              <time dateTime={post.date} className="shrink-0">
                {formatDate(post.date, dateFormat)}
              </time>
              <span className="truncate">{post.location}</span>
            </span>
            <span className="font-display text-xl leading-snug font-semibold transition-colors group-hover:text-accent">
              {post.title}
            </span>
            {showFlags && post.country && (
              <CountryFlag
                country={post.country}
                className="hidden! justify-self-end rounded-xs text-lg outline outline-black/20 sm:inline-block!"
              />
            )}
          </IntentLink>
        </li>
      ))}
    </ol>
  )
}
