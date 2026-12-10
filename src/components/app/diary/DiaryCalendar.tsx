import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  addMonthsISO,
  monthGrid,
  monthStartISO,
  formatMonthYear,
  todayISO,
} from '../../../lib/date'
import type { DiaryEntry } from '../../../lib/types'
import { cn } from '../../../lib/utils'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/**
 * A small month calendar used to find entries by date. Days that hold an entry
 * get a soft dot, and the 42-cell grid always keeps the same height.
 */
export function DiaryCalendar({
  entries,
  monthISO,
  selectedDate,
  onMonthChange,
  onSelectDate,
}: {
  entries: DiaryEntry[]
  monthISO: string
  selectedDate: string | null
  onMonthChange: (nextMonthISO: string) => void
  onSelectDate: (date: string | null) => void
}) {
  const today = todayISO()
  const cells = monthGrid(monthISO)
  const firstOfMonth = monthStartISO(monthISO)

  const counts = new Map<string, number>()
  for (const entry of entries) {
    counts.set(entry.date, (counts.get(entry.date) ?? 0) + 1)
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-ink">{formatMonthYear(firstOfMonth)}</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMonthChange(addMonthsISO(firstOfMonth, -1))}
            aria-label="Previous month"
            className="grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-lilac-50 hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMonthChange(addMonthsISO(firstOfMonth, 1))}
            aria-label="Next month"
            className="grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-lilac-50 hover:text-ink"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="pb-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-muted"
          >
            {day.slice(0, 1)}
          </span>
        ))}

        {cells.map((cell) => {
          const dayNumber = Number(cell.date.slice(8, 10))
          const hasEntry = counts.has(cell.date)
          const isSelected = selectedDate === cell.date
          const isToday = cell.date === today

          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : cell.date)}
              aria-pressed={isSelected}
              aria-label={`${cell.date}${hasEntry ? ', has an entry' : ''}`}
              className={cn(
                'relative grid h-8 place-items-center rounded-lg text-[11px] tabular-nums transition-colors',
                cell.inMonth ? 'text-ink' : 'text-muted',
                isSelected
                  ? 'bg-lilac-600 font-semibold text-white'
                  : 'hover:bg-lilac-50',
                isToday && !isSelected && 'font-semibold text-lilac-700 ring-1 ring-lilac-300',
              )}
            >
              {dayNumber}
              {hasEntry ? (
                <span
                  className={cn(
                    'absolute bottom-1 h-1 w-1 rounded-full',
                    isSelected ? 'bg-white/80' : 'bg-lilac-500',
                  )}
                />
              ) : null}
            </button>
          )
        })}
      </div>

      {selectedDate ? (
        <button
          type="button"
          onClick={() => onSelectDate(null)}
          className="mt-3 w-full rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-medium text-muted transition-colors hover:border-lilac-300 hover:text-ink"
        >
          Show all dates
        </button>
      ) : null}
    </div>
  )
}
