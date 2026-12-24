import { PackingChecklist } from '@/components/journal/PackingChecklist'
import { PageHeader } from '@/components/journal/PageHeader'
import { generatePageMetadata } from '@/lib/seo'
import { story } from '@/lib/story'

export const metadata = generatePageMetadata({
  title: 'Packing list',
  description: 'The practical packing list Chase uses for long-term travel.',
  path: '/packing-checklist',
  keywords: ['packing list', 'travel essentials'],
})

export default function PackingChecklistPage() {
  return (
    <main>
      <PageHeader
        title="Packing"
        lede="The compact list that made it through a year on the road."
        route={story.stops}
      />
      <div className="page-width pt-12">
        <PackingChecklist />
      </div>
    </main>
  )
}
