import Image from 'next/image'
import { preconnect } from 'react-dom'

import { CountryFlag } from '@/components/journal/CountryFlag'
import { PageHeader } from '@/components/journal/PageHeader'
import { vlogsData, type Vlog } from '@/content/vlogs-data'
import { generatePageMetadata } from '@/lib/seo'
import { story } from '@/lib/story'

export const metadata = generatePageMetadata({
  title: 'Vlogs',
  description: 'Travel videos from Chase Fagen’s journey.',
  path: '/vlogs',
  keywords: ['travel vlogs', 'travel videos'],
})

export default function VlogsPage() {
  preconnect('https://img.youtube.com')
  const [newest, ...others] = vlogsData
  return (
    <main>
      <PageHeader
        title="Vlogs"
        details={`${vlogsData.length} videos`}
        lede="Travel stories that work better in motion."
        route={story.stops}
      />

      <div className="page-width flex flex-col gap-14 pt-12">
        <Video vlog={newest} isFeature />
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((vlog) => (
            <li key={vlog.id}>
              <Video vlog={vlog} />
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}

function Video({
  vlog: { title, countries, place = countries[0], description, youtubeId },
  isFeature = false,
}: {
  vlog: Vlog
  /** Fills the page width, with the words beside the picture. */
  isFeature?: boolean
}) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${youtubeId}`}
      target="_blank"
      rel="noreferrer"
      className={`group grid gap-x-10 gap-y-3 ${isFeature ? 'items-center md:grid-cols-[3fr_2fr]' : ''}`}
    >
      <span className="relative block aspect-video overflow-hidden rounded-md bg-paper-deep">
        <Image
          src={`https://img.youtube.com/vi/${youtubeId}/${isFeature ? 'sddefault' : 'hqdefault'}.jpg`}
          alt=""
          fill
          unoptimized
          loading={isFeature ? 'eager' : 'lazy'}
          fetchPriority={isFeature ? 'high' : undefined}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </span>
      <span className="flex flex-col gap-3">
        <span className="flex items-center gap-2 text-sm text-ink-soft">
          {countries.map((country) => (
            <CountryFlag key={country} country={country} className="text-lg" />
          ))}
          {place}, on YouTube ↗
        </span>
        <span
          className={`font-display font-semibold group-hover:text-accent ${isFeature ? 'text-4xl leading-tight text-balance' : 'text-2xl leading-snug'}`}
        >
          {title}
        </span>
        <span className="text-base leading-relaxed text-ink-soft">
          {description}
        </span>
      </span>
    </a>
  )
}
