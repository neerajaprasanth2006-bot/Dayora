import { cn } from '../../lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative inline-grid shrink-0 place-items-center rounded-[14px] bg-gradient-to-br from-[#bda7ff] via-[#8b68f0] to-[#6040c9] ring-1 ring-white/40 shadow-[0_10px_24px_-12px_rgba(96,64,201,0.9)]',
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-[60%] w-[60%]">
        <circle cx="12" cy="10" r="3.1" fill="white" fillOpacity="0.96" />
        <path
          d="M5.2 15.2c1.5 0 2-2.1 6.8-2.1s5.3 2.1 6.8 2.1"
          stroke="white"
          strokeOpacity="0.72"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M7.4 18.6h9.2"
          stroke="white"
          strokeOpacity="0.35"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function Wordmark({
  className,
  markClassName,
  textClassName,
}: {
  className?: string
  markClassName?: string
  textClassName?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark className={cn('h-9 w-9', markClassName)} />
      <span
        className={cn(
          'font-display text-[27px] leading-none tracking-[-0.02em] text-ink',
          textClassName,
        )}
      >
        dayora<span className="text-lilac-500">.</span>
      </span>
    </span>
  )
}
