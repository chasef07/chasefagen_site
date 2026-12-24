import Link from 'next/link'

type Neighbor = { href: string; hint: string; label: React.ReactNode }

/** Links to the pages before and after this one on the trip. */
export function NeighborNav({
  label,
  before,
  after,
  className = 'page-width pt-16',
}: {
  label: string
  before?: Neighbor
  after?: Neighbor
  className?: string
}) {
  const name =
    'flex items-center gap-2.5 font-display text-xl font-semibold group-hover:text-accent'
  return (
    <nav
      aria-label={label}
      className={`grid gap-x-4 gap-y-6 sm:grid-cols-2 ${className}`}
    >
      {before && (
        <Link href={before.href} className="group flex flex-col gap-1">
          <span className="text-ink-soft">← {before.hint}</span>
          <span className={name}>{before.label}</span>
        </Link>
      )}
      {after && (
        <Link
          href={after.href}
          className="group flex flex-col gap-1 sm:col-start-2 sm:items-end sm:text-right"
        >
          <span className="text-ink-soft">{after.hint} →</span>
          <span className={name}>{after.label}</span>
        </Link>
      )}
    </nav>
  )
}
