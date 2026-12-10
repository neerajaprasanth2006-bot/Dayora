/**
 * Date helpers.
 * Dayora stores calendar days as plain strings in the form "YYYY-MM-DD"
 * (for example "2026-12-06"). That avoids timezone bugs that happen when a
 * date is converted back and forth between UTC and local time.
 */

export function toISODate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function fromISODate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1)
}

export function addDaysISO(iso: string, amount: number): string {
  const date = fromISODate(iso)
  date.setDate(date.getDate() + amount)
  return toISODate(date)
}

/** Returns the last `count` calendar days, oldest first, ending today. */
export function lastNDays(count: number, endISO = todayISO()): string[] {
  return Array.from({ length: count }, (_, index) => addDaysISO(endISO, index - (count - 1)))
}

export function formatLongDate(iso = todayISO()): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fromISODate(iso))
}

export function formatMonthYear(iso = todayISO()): string {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(
    fromISODate(iso),
  )
}

export function formatFullDate(iso = todayISO()): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fromISODate(iso))
}

/** First day of the month containing the given ISO date. */
export function monthStartISO(iso = todayISO()): string {
  const date = fromISODate(iso)
  return toISODate(new Date(date.getFullYear(), date.getMonth(), 1))
}

export function addMonthsISO(iso: string, amount: number): string {
  const date = fromISODate(iso)
  date.setMonth(date.getMonth() + amount)
  return toISODate(date)
}

/**
 * Six weeks of calendar cells (Monday first), including the soft days from
 * the previous and next month. Used by the diary history calendar.
 */
export function monthGrid(monthISO: string): Array<{ date: string; inMonth: boolean }> {
  const first = fromISODate(monthStartISO(monthISO))
  const mondayOffset = (first.getDay() + 6) % 7
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - mondayOffset)

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    return {
      date: toISODate(date),
      inMonth: date.getMonth() === first.getMonth(),
    }
  })
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(
    fromISODate(iso),
  )
}

export function weekdayShort(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(fromISODate(iso))
}

/** "Today", "Tomorrow", or "Mon 9". */
export function relativeDay(iso: string, today = todayISO()): string {
  if (iso === today) return 'Today'
  if (iso === addDaysISO(today, 1)) return 'Tomorrow'
  if (iso === addDaysISO(today, -1)) return 'Yesterday'
  return `${weekdayShort(iso)} ${fromISODate(iso).getDate()}`
}

/** "09:30" -> "9:30 AM" */
export function formatTime(time?: string): string {
  if (!time) return ''
  const [hours, minutes] = time.split(':').map(Number)
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 === 0 ? 12 : hours % 12
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${suffix}`
}

export function greetingForNow(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}
