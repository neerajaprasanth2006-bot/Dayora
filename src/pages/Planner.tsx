import { useMemo, useState, type FormEvent } from 'react'
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Inbox,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Segmented } from '../components/ui/Segmented'
import { Toast } from '../components/ui/Toast'
import { PRIORITY_META } from '../lib/constants'
import { addDaysISO, formatLongDate, formatTime, relativeDay, todayISO } from '../lib/date'
import { taskStats } from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import type { Task, TaskPriority } from '../lib/types'
import { cn } from '../lib/utils'

type Filter = 'all' | 'pending' | 'done'

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }

export default function PlannerPage() {
  const { data, saveTask, toggleTask, deleteTask } = usePreview()
  const today = todayISO()
  const [selectedDate, setSelectedDate] = useState(today)
  const [filter, setFilter] = useState<Filter>('all')
  const [toast, setToast] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [time, setTime] = useState('')
  const [tag, setTag] = useState('')

  const dayTasks = useMemo(
    () =>
      data.tasks
        .filter((task) => task.date === selectedDate)
        .sort(
          (a, b) =>
            Number(a.completed) - Number(b.completed) ||
            (a.time ?? '99:99').localeCompare(b.time ?? '99:99') ||
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
        ),
    [data.tasks, selectedDate],
  )

  const visibleTasks = dayTasks.filter((task) =>
    filter === 'all' ? true : filter === 'done' ? task.completed : !task.completed,
  )
  const stats = taskStats(data.tasks, selectedDate)

  const resetForm = () => {
    setTitle('')
    setNotes('')
    setPriority('medium')
    setTime('')
    setTag('')
    setEditingId(null)
  }

  const startEdit = (task: Task) => {
    setEditingId(task.id)
    setTitle(task.title)
    setNotes(task.notes ?? '')
    setPriority(task.priority)
    setTime(task.time ?? '')
    setTag(task.tag ?? '')
    document.getElementById('planner-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return
    saveTask({
      id: editingId ?? undefined,
      title,
      notes,
      priority,
      time,
      tag,
      date: selectedDate,
    })
    setToast(editingId ? 'Task updated' : 'Task added')
    resetForm()
  }

  const handleDelete = (id: string) => {
    deleteTask(id)
    if (editingId === id) resetForm()
    setToast('Task deleted')
  }

  const moveDate = (amount: number) => {
    setSelectedDate((current) => addDaysISO(current, amount))
    resetForm()
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Plan"
        badge="Saved on this device"
        title={
          <>
            Your <span className="italic text-gradient">daily plan</span>.
          </>
        }
        description="Add, edit, complete and remove the tasks that shape your day. Everything is saved automatically in this browser."
        actions={
          <Button onClick={() => document.getElementById('planner-form')?.scrollIntoView({ behavior: 'smooth' })}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        }
      />

      <Card className="mt-5 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => moveDate(-1)} aria-label="Previous day">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0 flex-1 text-center sm:min-w-[190px]">
              <p className="truncate text-[13px] font-semibold text-ink">{formatLongDate(selectedDate)}</p>
              <p className="mt-0.5 text-[10px] text-muted">
                {relativeDay(selectedDate, today)} · {stats.done}/{stats.total} done
              </p>
            </div>
            <Button variant="outline" size="icon" onClick={() => moveDate(1)} aria-label="Next day">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <span className="sr-only">Choose a date</span>
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => {
                  if (event.target.value) setSelectedDate(event.target.value)
                  resetForm()
                }}
                className="h-9 rounded-full border border-line bg-white pl-9 pr-3 text-[11.5px] text-ink outline-none focus:border-lilac-300"
              />
            </label>
            <Button variant={selectedDate === today ? 'soft' : 'outline'} size="sm" onClick={() => setSelectedDate(today)}>
              Today
            </Button>
            <Segmented
              label="Filter tasks"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'All' },
                { value: 'pending', label: 'To do' },
                { value: 'done', label: 'Done' },
              ]}
            />
          </div>
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="p-5">
          <CardHeading
            title={filter === 'done' ? 'Completed tasks' : filter === 'pending' ? 'Still to do' : 'Tasks'}
            description={dayTasks.length === 0 ? 'Nothing is planned for this day yet.' : `${dayTasks.length} saved task${dayTasks.length === 1 ? '' : 's'} for this day.`}
            action={
              <span className="rounded-full bg-lilac-50 px-2.5 py-1 text-[10px] font-medium text-lilac-800">
                {stats.rate}% complete
              </span>
            }
          />

          <div className="mt-4 space-y-2">
            {visibleTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-line bg-lilac-50/30 py-12 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-lilac-500">
                  <Inbox className="h-5 w-5" />
                </span>
                <p className="text-[13px] font-medium text-ink">
                  {dayTasks.length === 0 ? 'A clear page' : 'Nothing matches this filter'}
                </p>
                <p className="max-w-[260px] text-[11px] leading-relaxed text-muted">
                  {dayTasks.length === 0
                    ? 'Add your first task for this day. One small, honest step is enough.'
                    : 'Switch the filter to see the other tasks saved for this day.'}
                </p>
              </div>
            ) : (
              visibleTasks.map((task) => {
                const meta = PRIORITY_META[task.priority]
                return (
                  <div
                    key={task.id}
                    className={cn(
                      'group flex items-start gap-3 rounded-2xl border border-line/80 bg-white p-3 transition-colors hover:border-lilac-200',
                      task.completed && 'bg-lilac-50/30',
                    )}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={task.completed}
                      aria-label={task.completed ? `Mark ${task.title} as not done` : `Complete ${task.title}`}
                      onClick={() => {
                        toggleTask(task.id)
                        setToast(task.completed ? 'Task reopened' : 'Task completed')
                      }}
                      className={cn(
                        'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all',
                        task.completed
                          ? 'border-lilac-600 bg-lilac-600 text-white'
                          : 'border-[#d9d1ea] bg-white text-transparent hover:border-lilac-400 hover:bg-lilac-50',
                      )}
                    >
                      <Check className="h-3 w-3" strokeWidth={3.2} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          'text-[13px] font-medium leading-snug text-ink',
                          task.completed && 'text-muted line-through decoration-muted/40',
                        )}
                      >
                        {task.title}
                      </p>
                      {task.notes ? <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{task.notes}</p> : null}
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[9.5px] text-muted">
                        <span className="inline-flex items-center gap-1">
                          <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                          {meta.label}
                        </span>
                        {task.time ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {formatTime(task.time)}
                          </span>
                        ) : null}
                        {task.tag ? (
                          <span className="rounded-full bg-lilac-50 px-1.5 py-0.5 font-medium text-lilac-800">{task.tag}</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        aria-label={`Edit ${task.title}`}
                        className="grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-lilac-50 hover:text-lilac-700"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="grid h-7 w-7 place-items-center rounded-full text-muted transition-colors hover:bg-blush-100 hover:text-blush-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </Card>

        <Card id="planner-form" className="h-fit scroll-mt-24 p-5">
          <CardHeading
            title={editingId ? 'Edit task' : 'Add a task'}
            description={editingId ? 'Update the details and save your changes.' : `Saving to ${formatLongDate(selectedDate)}.`}
            action={
              editingId ? (
                <Button variant="ghost" size="sm" onClick={resetForm}>
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </Button>
              ) : null
            }
          />

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Task</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={140}
                required
                placeholder="What needs doing?"
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>

            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Notes (optional)</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                maxLength={300}
                rows={2}
                placeholder="A little context, if useful"
                className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-[12px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Priority</span>
                <select
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as TaskPriority)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-2.5 text-[12px] text-ink outline-none focus:border-lilac-400"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Time</span>
                <input
                  type="time"
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-2.5 text-[12px] text-ink outline-none focus:border-lilac-400"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Tag (optional)</span>
              <input
                value={tag}
                onChange={(event) => setTag(event.target.value)}
                maxLength={30}
                placeholder="Work, health, home…"
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>

            <Button type="submit" className="w-full" disabled={!title.trim()}>
              {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Save changes' : 'Add task'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
