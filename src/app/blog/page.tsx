import { EntryList } from '@/components/journal/EntryList'
import { IntentLink } from '@/components/journal/IntentLink'
import { PageHeader } from '@/components/journal/PageHeader'
import { posts } from '@/content/blog/publication'
import { buildJournalYears } from '@/lib/journal'
import { generatePageMetadata } from '@/lib/seo'

export const metadata = generatePageMetadata({
  title: 'Every Entry',
  description: `All ${posts.length} entries from Chase Fagen's travel journal, month by month.`,
  path: '/blog',
  keywords: ['travel journal', 'travel stories'],
})

export default function EntriesPage() {
  const years = buildJournalYears(posts)

  return (
    <main>
      <PageHeader title="Every entry" details={`${posts.length} entries`} />

      {years.map((year) => (
        <section
          key={year.year}
          aria-labelledby={`year-${year.year}`}
          className="page-width flex flex-col gap-10 pt-14"
        >
          <h2
            id={`year-${year.year}`}
            className="flex items-baseline justify-between gap-4 font-display text-5xl font-semibold"
          >
            {year.year}
            <span className="text-base text-ink-soft">
              {year.postCount} entries
            </span>
          </h2>
          {year.months.map((month) => (
            <section
              key={month.key}
              aria-labelledby={`month-${month.key}`}
              className="flex flex-col gap-3"
            >
              <h3 id={`month-${month.key}`} className="text-lg font-semibold">
                <IntentLink href={month.href} className="hover:text-accent">
                  {month.label}
                </IntentLink>
                <span className="font-normal text-ink-soft">
                  , {month.posts.length}{' '}
                  {month.posts.length === 1 ? 'entry' : 'entries'}
                </span>
              </h3>
              <EntryList posts={month.posts} dateFormat="short" />
            </section>
          ))}
        </section>
      ))}
    </main>
  )
}
