import { useMemo, useState, type FormEvent } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Toast } from '../components/ui/Toast'
import { EVENT_KIND_META } from '../lib/constants'
import {
  addMonthsISO,
  formatLongDate,
  formatMonthYear,
  formatShortDate,
  formatTime,
  fromISODate,
  monthGrid,
  monthStartISO,
  relativeDay,
  todayISO,
} from '../lib/date'
import { usePreview } from '../lib/preview-store'
import type { CalendarEvent, EventKind } from '../lib/types'
import { cn } from '../lib/utils'

export default function CalendarPage() {
  const { data, saveEvent, deleteEvent } = usePreview()
  const today = todayISO()
  const [monthISO, setMonthISO] = useState(today)
  const [selectedDate, setSelectedDate] = useState(today)
  const [toast, setToast] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CalendarEvent | null>(null)

  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  const [time, setTime] = useState('')
  const [kind, setKind] = useState<EventKind>('personal')

  const cells = useMemo(() => monthGrid(monthISO), [monthISO])
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const event of data.events) {
      const list = map.get(event.date) ?? []
      list.push(event)
      map.set(event.date, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.time ?? '23:59').localeCompare(b.time ?? '23:59'))
    }
    return map
  }, [data.events])

  const selectedEvents = eventsByDate.get(selectedDate) ?? []
  const monthPrefix = monthISO.slice(0, 7)
  const monthEvents = data.events.filter((event) => event.date.startsWith(monthPrefix))

  const openNew = (eventDate = selectedDate) => {
    setEditing(null)
    setTitle('')
    setDate(eventDate)
    setTime('')
    setKind('personal')
    setOpen(true)
  }

  const openEdit = (event: CalendarEvent) => {
    setEditing(event)
    setTitle(event.title)
    setDate(event.date)
    setTime(event.time ?? '')
    setKind(event.kind)
    setOpen(true)
  }

  const handleSubmit = (formEvent: FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault()
    if (!title.trim()) return
    const id = saveEvent({ id: editing?.id, title, date, time, kind })
    if (id) {
      setSelectedDate(date)
      setMonthISO(date)
    }
    setOpen(false)
    setToast(editing ? 'Event updated' : 'Event added')
  }

  const handleDelete = (id: string) => {
    deleteEvent(id)
    setToast('Event deleted')
  }

  const moveMonth = (amount: number) => {
    const next = addMonthsISO(monthISO, amount)
    setMonthISO(next)
    setSelectedDate(monthStartISO(next))
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Plan"
        badge="Saved on this device"
        title={
          <>
            Your <span className="italic text-gradient">monthly calendar</span>.
          </>
        }
        description="See the shape of the month and keep events in one calm place. Click a day, then add or edit what belongs there."
        actions={
          <Button onClick={() => openNew(selectedDate)}>
            <Plus className="h-4 w-4" />
            New event
          </Button>
        }
      />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => moveMonth(-1)} aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="min-w-[150px] text-center">
                <h2 className="font-display text-[22px] leading-none text-ink">{formatMonthYear(monthISO)}</h2>
                <p className="mt-1 text-[10px] text-muted">{monthEvents.length} saved event{monthEvents.length === 1 ? '' : 's'}</p>
              </div>
              <Button variant="outline" size="icon" onClick={() => moveMonth(1)} aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <Button
              variant="soft"
              size="sm"
              onClick={() => {
                setMonthISO(today)
                setSelectedDate(today)
              }}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              This month
            </Button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-muted sm:gap-1.5">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <span key={day} className="py-1">{day}</span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((cell) => {
              const events = eventsByDate.get(cell.date) ?? []
              const isToday = cell.date === today
              const isSelected = cell.date === selectedDate
              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  className={cn(
                    'relative flex min-h-[58px] flex-col rounded-xl border p-1.5 text-left transition-colors sm:min-h-[84px] sm:p-2',
                    isSelected
                      ? 'border-lilac-400 bg-lilac-50 ring-2 ring-lilac-500/15'
                      : 'border-line/70 bg-white hover:border-lilac-200 hover:bg-lilac-50/40',
                    !cell.inMonth && 'opacity-45',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold',
                      isToday ? 'bg-lilac-600 text-white' : 'text-ink',
                    )}
                  >
                    {fromISODate(cell.date).getDate()}
                  </span>
                  <div className="mt-1 hidden min-w-0 flex-1 space-y-0.5 sm:block">
                    {events.slice(0, 2).map((event) => (
                      <span
                        key={event.id}
                        className={cn('block truncate rounded px-1 py-0.5 text-[8.5px] font-medium', EVENT_KIND_META[event.kind].tile)}
                      >
                        {event.title}
                      </span>
                    ))}
                    {events.length > 2 ? (
                      <span className="block px-1 text-[8.5px] text-muted">+{events.length - 2} more</span>
                    ) : null}
                  </div>
                  {events.length > 0 ? (
                    <span className="mt-auto flex gap-0.5 sm:hidden">
                      {events.slice(0, 3).map((event) => (
                        <span key={event.id} className={cn('h-1 w-1 rounded-full', EVENT_KIND_META[event.kind].dot)} />
                      ))}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <CardHeading
              title={formatLongDate(selectedDate)}
              description={`${relativeDay(selectedDate, today)} · ${selectedEvents.length} event${selectedEvents.length === 1 ? '' : 's'}`}
              action={
                <Button size="sm" variant="soft" onClick={() => openNew(selectedDate)}>
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </Button>
              }
            />

            <div className="mt-4 space-y-2">
              {selectedEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-lilac-50/30 px-4 py-8 text-center">
                  <MapPin className="mx-auto h-5 w-5 text-lilac-400" />
                  <p className="mt-2 text-[12px] font-medium text-ink">Nothing on this day</p>
                  <p className="mt-1 text-[10.5px] text-muted">Add an event when something takes shape.</p>
                </div>
              ) : (
                selectedEvents.map((event) => {
                  const meta = EVENT_KIND_META[event.kind]
                  return (
                    <div key={event.id} className="group rounded-2xl border border-line/80 bg-white p-3">
                      <div className="flex items-start gap-2.5">
                        <span className={cn('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg', meta.tile)}>
                          <span className={cn('h-2 w-2 rounded-full', meta.dot)} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-medium leading-snug text-ink">{event.title}</p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[9.5px] text-muted">
                            <span>{meta.label}</span>
                            {event.time ? (
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-2.5 w-2.5" />
                                {formatTime(event.time)}
                              </span>
                            ) : null}
                            <span>{formatShortDate(event.date)}</span>
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEdit(event)}
                            aria-label={`Edit ${event.title}`}
                            className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-lilac-50 hover:text-lilac-700"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(event.id)}
                            aria-label={`Delete ${event.title}`}
                            className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-blush-100 hover:text-blush-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeading title="This month" description="A quick list of saved events." />
            <div className="mt-3 space-y-2">
              {monthEvents.length === 0 ? (
                <p className="text-[11px] leading-relaxed text-muted">No events are saved for {formatMonthYear(monthISO)} yet.</p>
              ) : (
                [...monthEvents]
                  .sort((a, b) => `${a.date}T${a.time ?? '23:59'}`.localeCompare(`${b.date}T${b.time ?? '23:59'}`))
                  .slice(0, 6)
                  .map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => {
                        setSelectedDate(event.date)
                        setMonthISO(event.date)
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-lilac-50"
                    >
                      <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', EVENT_KIND_META[event.kind].dot)} />
                      <span className="min-w-0 flex-1 truncate text-[11px] text-ink">{event.title}</span>
                      <span className="shrink-0 text-[9.5px] text-muted">{formatShortDate(event.date)}</span>
                    </button>
                  ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit event' : 'Add an event'}
        description="Events are saved to this browser and appear in the month view."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="event-form" disabled={!title.trim()}>
              {editing ? 'Save changes' : 'Add event'}
            </Button>
          </>
        }
      >
        <form id="event-form" onSubmit={handleSubmit} className="space-y-3">
          <label className="block">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Event</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              maxLength={120}
              placeholder="What is happening?"
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[13px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Date</span>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Time (optional)</span>
              <input
                type="time"
                value={time}
                onChange={(event) => setTime(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Type</span>
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as EventKind)}
              className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
            >
              {Object.entries(EVENT_KIND_META).map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </select>
          </label>
        </form>
      </Modal>
    </div>
  )
}
