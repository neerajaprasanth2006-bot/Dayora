import { cn } from '../../lib/utils'

export function initialsOf(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'D'
  )
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = initialsOf(name)

  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-lilac-200 via-lilac-300 to-[#e6c7ea] text-[11px] font-semibold text-lilac-900 ring-2 ring-white',
        className,
      )}
      aria-hidden="true"
    >
      {initials || 'D'}
    </span>
  )
}
