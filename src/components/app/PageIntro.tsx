import type { ReactNode } from 'react'

export function PageIntro({
  eyebrow,
  title,
  description,
  badge,
  actions,
}: {
  eyebrow: string
  title: ReactNode
  description?: string
  badge?: string
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-lilac-800">
          <span className="h-1.5 w-1.5 rounded-full bg-lilac-500" />
          {eyebrow}
          {badge ? (
            <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[8.5px] font-medium normal-case tracking-normal text-muted">
              {badge}
            </span>
          ) : null}
        </div>
        <h1 className="mt-2 font-display text-[34px] leading-[1.03] tracking-[-0.02em] text-ink sm:text-[42px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-2xl text-[12.5px] leading-relaxed text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}
