import { SiteFooter } from '@/components/journal/SiteFooter'

export function SiteShell({
  className,
  header,
  children,
}: {
  className: string
  header: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div
      className={`flex min-h-svh flex-col bg-paper font-serif text-ink ${className}`}
    >
      <a
        href="#main-content"
        className="fixed top-3 left-3 z-50 -translate-y-20 bg-ink px-3 py-2 font-mono text-sm text-paper transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      {header}
      <div id="main-content" className="flex-1">
        {children}
      </div>
      <SiteFooter />
    </div>
  )
}
