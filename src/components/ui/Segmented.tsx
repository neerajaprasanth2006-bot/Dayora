import { cn } from '../../lib/utils'

/**
 * A small pill switcher used for task filters and chart ranges.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
  label: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border border-line bg-lilac-50/60 p-1',
        className,
      )}
      role="group"
      aria-label={label}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              'rounded-full px-3 py-1.5 text-[11px] font-medium transition-all duration-200',
              active
                ? 'bg-white text-ink shadow-[0_2px_8px_-2px_rgba(89,59,171,0.25)]'
                : 'text-muted hover:text-ink',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
