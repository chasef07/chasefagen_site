import { Fraunces, IBM_Plex_Mono, Newsreader } from 'next/font/google'

import { SiteHeader } from '@/components/journal/SiteHeader'
import { SiteShell } from '@/components/journal/SiteShell'

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  variable: '--display-face',
})
const newsreader = Newsreader({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--body-face',
})
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--label-face',
})

export function JournalShell({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell
      className={`${fraunces.variable} ${newsreader.variable} ${plexMono.variable}`}
      header={<SiteHeader />}
    >
      {children}
    </SiteShell>
  )
}
