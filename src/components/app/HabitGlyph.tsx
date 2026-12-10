import { Activity, BookOpen, Droplets, Leaf, Moon, PenLine, type LucideIcon } from 'lucide-react'
import type { HabitIconName } from '../../lib/types'
import { cn } from '../../lib/utils'

const HABIT_ICONS: Record<HabitIconName, LucideIcon> = {
  water: Droplets,
  book: BookOpen,
  move: Activity,
  moon: Moon,
  pen: PenLine,
  leaf: Leaf,
}

export function HabitGlyph({ name, className }: { name: HabitIconName; className?: string }) {
  const Icon = HABIT_ICONS[name]
  return <Icon className={cn('h-4 w-4', className)} aria-hidden="true" />
}
