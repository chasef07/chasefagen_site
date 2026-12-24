import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EntryList } from '@/components/journal/EntryList'
import { PageHeader } from '@/components/journal/PageHeader'
import {
  archiveStaticParams,
  getAdjacentArchives,
  getArchive,
  getPostsForArchive,
} from '@/content/blog/publication'
import { getCountry } from '@/lib/countries'
import { formatDate } from '@/lib/dates'
import { generatePageMetadata } from '@/lib/seo'
import { routeToPost } from '@/lib/story'

type Props = {
  params: Promise<{ year: string; month: string }>
}

export function generateStaticParams() {
  return archiveStaticParams()
}

export async function generateMetadata({ params }: Props) {
  const { year, month } = await params
  const archive = getArchive(year, month)

  if (!archive) return { title: 'Journal month not found | Chase Fagen' }

  return generatePageMetadata({
    title: `${archive.displayDate} Travel Journal`,
    description: archive.excerpt,
    path: archive.url,
    type: 'article',
  })
}

export default async function ArchivePage({ params }: Props) {
  const { year, month } = await params
  const archive = getArchive(year, month)
  const monthPosts = getPostsForArchive(year, month)
  if (!archive) notFound()

  if (monthPosts.length === 0) {
    return (
      <main>
        <PageHeader
          title={archive.displayDate}
          lede="This month is on the timeline, but its first post has not been published."
        />
        <div className="page-width pt-10">
          <Link href="/blog" className="text-link">
            See every entry
          </Link>
        </div>
      </main>
    )
  }

  const oldestFirst = [...monthPosts].reverse()
  const countries = [
    ...new Set(oldestFirst.map((post) => getCountry(post.country)?.name)),
  ].filter(Boolean)
  const subtitle = archive.title.startsWith(`${archive.displayDate}: `)
    ? archive.title.slice(archive.displayDate.length + 2)
    : undefined
  const photos = oldestFirst
    .flatMap((post) =>
      post.images.slice(0, 1).map((image) => ({ post, image })),
    )
    .slice(0, 6)
  const { newer, older } = getAdjacentArchives(archive)

  return (
    <main>
      <PageHeader
        title={archive.displayDate}
        details={[
          `${monthPosts.length} ${monthPosts.length === 1 ? 'entry' : 'entries'}`,
          ...countries,
        ].join(', ')}
        lede={subtitle ? `${subtitle}. ${archive.excerpt}` : archive.excerpt}
        route={routeToPost(monthPosts[0])}
      />

      {photos.length > 0 && (
        <section
          aria-label={`Photos from ${archive.displayDate}`}
          className="page-width grid grid-cols-2 gap-x-4 gap-y-6 pt-10 md:grid-cols-3"
        >
          {photos.map(({ post, image }, index) => (
            <Link
              key={image.src}
              href={post.url}
              className="group flex flex-col gap-2"
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-paper-deep">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  priority={index < 3}
                  sizes="(max-width: 768px) 50vw, 360px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  style={{ objectPosition: image.imagePosition }}
                />
              </span>
              <span className="text-sm text-ink-soft group-hover:text-accent">
                {formatDate(post.date, 'short')}, {post.title}
              </span>
            </Link>
          ))}
        </section>
      )}

      <section
        aria-labelledby="entries-heading"
        className="page-width flex flex-col gap-5 pt-12"
      >
        <h2
          id="entries-heading"
          className="font-display text-3xl font-semibold"
        >
          Entries
        </h2>
        <EntryList posts={oldestFirst} dateFormat="short" />
      </section>

      <nav
        aria-label="Other months"
        className="page-width grid gap-4 pt-14 sm:grid-cols-2"
      >
        {older && (
          <Link href={older.url} className="group flex flex-col gap-1">
            <span className="text-ink-soft">← Earlier month</span>
            <span className="font-display text-xl font-semibold group-hover:text-accent">
              {older.displayDate}
            </span>
          </Link>
        )}
        {newer && (
          <Link
            href={newer.url}
            className="group flex flex-col gap-1 sm:col-start-2 sm:text-right"
          >
            <span className="text-ink-soft">Later month →</span>
            <span className="font-display text-xl font-semibold group-hover:text-accent">
              {newer.displayDate}
            </span>
          </Link>
        )}
      </nav>
    </main>
  )
}
