import { Cabin, Zilla_Slab } from 'next/font/google'
import Link from 'next/link'

import { SiteNav } from '@/components/journal/SiteNav'
import { SiteShell } from '@/components/journal/SiteShell'

const zillaSlab = Zilla_Slab({
  subsets: ['latin'],
  weight: '600',
  variable: '--display-face',
})
const cabin = Cabin({ subsets: ['latin'], variable: '--body-face' })

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SiteShell
      className={`${zillaSlab.variable} ${cabin.variable} theme-atlas`}
      header={
        <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 pt-3 sm:px-8">
          <Link href="/" className="font-display text-2xl font-semibold">
            Chase Fagen
          </Link>
          <SiteNav className="-mx-2.5 text-base font-semibold" />
        </header>
      }
    >
      {children}
    </SiteShell>
  )
}
