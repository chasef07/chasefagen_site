import { PackingChecklist } from '@/components/journal/PackingChecklist'
import { PageHeader } from '@/components/journal/PageHeader'
import { generatePageMetadata } from '@/lib/seo'

export const metadata = generatePageMetadata({
  title: 'Packing list',
  description: 'The practical packing list Chase uses for long-term travel.',
  path: '/packing-checklist',
  keywords: ['packing list', 'travel essentials'],
})

export default function PackingChecklistPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-8">
      <PageHeader
        eyebrow="Carry-on tested"
        title="Packing"
        lede="The compact list that made it through a year on the road."
      />
      <div className="pt-12">
        <PackingChecklist />
      </div>
    </main>
  )
}
