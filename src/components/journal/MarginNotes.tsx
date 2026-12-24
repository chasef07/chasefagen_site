import Link from 'next/link'

import { offsetLabel } from '@/lib/dates'
import type { JournalEcho } from '@/lib/journal'

export function MarginNote({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 text-base leading-relaxed">
      <h2 className="border-b border-rule pb-2 text-lg font-semibold">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function EchoList({ echoes }: { echoes: JournalEcho[] }) {
  return (
    <ul className="flex flex-col gap-5">
      {echoes.map(({ year, post, offsetDays }) => (
        <li key={post.id}>
          <Link href={post.url} className="group flex flex-col gap-1">
            <span className="text-accent">
              {year}, {offsetLabel(offsetDays)}
            </span>
            <span className="font-display text-[22px] leading-tight font-semibold transition-colors group-hover:text-accent">
              {post.title}
            </span>
            <span className="text-ink-soft">{post.location}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
