export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow: React.ReactNode
  title: string
  lede?: string
  children?: React.ReactNode
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-rule pt-14 pb-12 sm:pt-20">
      <p className="font-mono text-[13px] tracking-[0.08em] text-ink-soft uppercase">
        {eyebrow}
      </p>
      <h1 className="font-display text-[clamp(3.5rem,11vw,9rem)] leading-[0.88] font-light tracking-[-0.035em] italic">
        {title}
      </h1>
      {children}
      {lede && (
        <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">
          {lede}
        </p>
      )}
    </header>
  )
}
