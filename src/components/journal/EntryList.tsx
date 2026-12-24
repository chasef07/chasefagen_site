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
            className={`group grid gap-x-5 gap-y-0.5 py-3.5 sm:items-baseline ${dateFormat === 'short' ? 'sm:grid-cols-[4rem_minmax(0,1fr)_2rem]' : 'sm:grid-cols-[6.5rem_minmax(0,1fr)_2rem]'}`}
          >
            <span className="font-display text-xl leading-snug font-semibold transition-colors group-hover:text-accent sm:col-start-2">
              {post.title}
            </span>
            <span className="flex min-w-0 gap-2 text-sm text-ink-soft sm:contents">
              <time
                dateTime={post.date}
                className="shrink-0 sm:col-start-1 sm:row-start-1"
              >
                {formatDate(post.date, dateFormat)}
              </time>
              <span className="truncate sm:col-start-2">{post.location}</span>
            </span>
            {showFlags && post.country && (
              <CountryFlag
                country={post.country}
                className="hidden! justify-self-end sm:col-start-3 sm:row-start-1 text-lg sm:inline-block!"
              />
            )}
          </IntentLink>
        </li>
      ))}
    </ol>
  )
}
