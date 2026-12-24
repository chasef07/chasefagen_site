import { posts } from '@/content/blog/publication'

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-sea">
      <p className="page-width py-8">
        {posts.length} entries, written on the road since September 2024
      </p>
    </footer>
  )
}
