import { CalendarDays, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EVENT_KIND_META } from '../../../lib/constants'
import { formatTime, fromISODate, relativeDay, todayISO, weekdayShort } from '../../../lib/date'
import { upcomingEvents } from '../../../lib/metrics'
import { usePreview } from '../../../lib/preview-store'
import { cn } from '../../../lib/utils'
import { Card, CardHeading } from '../../ui/Card'

export function UpcomingCard() {
  const { data } = usePreview()
  const today = todayISO()
  const items = upcomingEvents(data.events, 4, today)

  return (
    <Card className="p-5">
      <CardHeading
        title="Coming up"
        description="Events and dates from your calendar."
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-lilac-50 px-2.5 py-1 text-[10px] font-medium text-lilac-800">
            <CalendarDays className="h-3 w-3" />
            {items.length}
          </span>
        }
      />

      <div className="mt-2 divide-y divide-line/60">
        {items.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-lilac-50/40 px-4 py-6 text-center">
            <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-white text-lilac-700 shadow-soft">
              <CalendarDays className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <p className="mt-2 text-[11.5px] font-medium text-ink">Nothing coming up</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Add an event or date to your calendar.</p>
            <Link
              to="/app/calendar"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-lilac-800 hover:underline"
            >
              <Plus className="h-3 w-3" />
              Open calendar
            </Link>
          </div>
        ) : null}
        {items.map((event) => {
          const kind = EVENT_KIND_META[event.kind]
          const date = fromISODate(event.date)
          return (
            <div key={event.id} className="flex items-center gap-3 py-2.5">
              <div
                className={cn(
                  'grid h-10 w-10 shrink-0 place-items-center rounded-xl border text-center',
                  event.date === today
                    ? 'border-lilac-200 bg-lilac-50'
                    : 'border-line bg-white',
                )}
              >
                <div>
                  <p className="text-[8px] font-medium uppercase leading-none tracking-wide text-muted">
                    {weekdayShort(event.date)}
                  </p>
                  <p className="mt-0.5 text-[13px] font-semibold leading-none text-ink">
                    {date.getDate()}
                  </p>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium leading-tight text-ink">
                  {event.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[9.5px] text-muted">
                  <span>{relativeDay(event.date, today)}</span>
                  {event.time ? <span>· {formatTime(event.time)}</span> : null}
                  <span className={cn('rounded-full px-1.5 py-0.5 text-[8.5px] font-medium', kind.tile)}>
                    {kind.label}
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="mt-2 border-t border-line/70 pt-2.5 text-[9.5px] text-muted">
        Your saved events. Open the calendar to add or change dates.
      </p>
    </Card>
  )
}
