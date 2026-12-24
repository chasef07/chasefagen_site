import { EntryList } from '@/components/journal/EntryList'
import { IntentLink } from '@/components/journal/IntentLink'
import { PageHeader } from '@/components/journal/PageHeader'
import { posts } from '@/content/blog/publication'
import { countryPages } from '@/content/world-journey'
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
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <PageHeader
        eyebrow={
          <>
            {posts.length} entries · {countryPages.length} countries
          </>
        }
        title="Every entry"
      />

      {years.map((year) => (
        <section
          key={year.year}
          aria-labelledby={`year-${year.year}`}
          className="flex flex-col gap-10 pt-14"
        >
          <h2
            id={`year-${year.year}`}
            className="flex items-baseline justify-between gap-4 font-display text-6xl"
          >
            {year.year}
            <span className="font-mono text-[13px] tracking-[0.08em] text-ink-soft uppercase">
              {year.postCount} entries
            </span>
          </h2>
          {year.months.map((month) => (
            <section
              key={month.key}
              aria-labelledby={`month-${month.key}`}
              className="flex flex-col gap-3"
            >
              <h3
                id={`month-${month.key}`}
                className="font-mono text-xs tracking-[0.12em] uppercase"
              >
                <IntentLink href={month.href} className="hover:text-accent">
                  {month.label}
                </IntentLink>
                <span className="text-ink-soft"> · {month.posts.length}</span>
              </h3>
              <EntryList posts={month.posts} dateFormat="short" />
            </section>
          ))}
        </section>
      ))}
    </main>
  )
}
