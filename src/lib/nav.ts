import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Flame,
  HeartPulse,
  LayoutDashboard,
  ListChecks,
  Settings,
  Sparkles,
  Target,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
}

export const NAV_GROUPS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', to: '/app', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Plan',
    items: [
      { label: 'Daily planner', to: '/app/planner', icon: ListChecks },
      { label: 'Monthly calendar', to: '/app/calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'Reflect',
    items: [
      { label: 'Digital diary', to: '/app/diary', icon: BookOpen },
      { label: 'Mood tracker', to: '/app/mood', icon: HeartPulse },
    ],
  },
  {
    label: 'Grow',
    items: [
      { label: 'Habit tracker', to: '/app/habits', icon: Flame },
      { label: 'Goals', to: '/app/goals', icon: Target },
      { label: 'Analytics', to: '/app/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Companion',
    items: [{ label: 'AI companion', to: '/app/companion', icon: Sparkles }],
  },
]

export const SETTINGS_ITEM: NavItem = {
  label: 'Settings',
  to: '/app/settings',
  icon: Settings,
}

const ALL_ITEMS = [...NAV_GROUPS.flatMap((group) => group.items), SETTINGS_ITEM]

export function pageTitleFor(pathname: string): string {
  if (pathname === '/app' || pathname === '/app/') return 'Dashboard'
  const match = ALL_ITEMS.find((item) => item.to !== '/app' && pathname.startsWith(item.to))
  return match?.label ?? 'Workspace'
}
