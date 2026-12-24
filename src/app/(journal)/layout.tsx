import { JournalShell } from '@/components/journal/JournalShell'

export default function JournalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <JournalShell>{children}</JournalShell>
}
