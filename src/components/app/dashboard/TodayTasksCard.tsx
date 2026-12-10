import { useMemo, useState, type FormEvent, type RefObject } from 'react'
import { Check, Clock, Inbox, Plus, Trash2 } from 'lucide-react'
import { PRIORITY_META } from '../../../lib/constants'
import { formatTime, todayISO } from '../../../lib/date'
import { taskStats } from '../../../lib/metrics'
import { usePreview } from '../../../lib/preview-store'
import type { Task, TaskPriority } from '../../../lib/types'
import { cn } from '../../../lib/utils'
import { Button } from '../../ui/Button'
import { Card, CardHeading } from '../../ui/Card'
import { Segmented } from '../../ui/Segmented'

type Filter = 'all' | 'pending' | 'done'

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 }

function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task
  onToggle: (id: string) => void
  onDelete: (id: string) => void
}) {
  const priority = PRIORITY_META[task.priority]

  return (
    <div className="group flex items-start gap-3 py-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.completed}
        aria-label={task.completed ? `Mark "${task.title}" as not done` : `Complete "${task.title}"`}
        onClick={() => onToggle(task.id)}
        className={cn(
          'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all duration-200',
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
            'text-[13.5px] font-medium leading-snug tracking-[-0.005em] text-ink transition-colors',
            task.completed && 'text-muted line-through decoration-muted/40',
          )}
        >
          {task.title}
        </p>
        {task.notes ? (
          <p className="mt-0.5 truncate text-[10.5px] text-muted">{task.notes}</p>
        ) : null}
        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
            {priority.label}
          </span>
          {task.time ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(task.time)}
            </span>
          ) : null}
          {task.tag ? (
            <span className="rounded-full bg-lilac-50 px-1.5 py-0.5 text-[9.5px] font-medium text-lilac-800">
              {task.tag}
            </span>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Delete "${task.title}"`}
        className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted opacity-70 transition-all hover:bg-blush-100 hover:text-blush-700 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

export function TodayTasksCard({
  inputRef,
  onNotify,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  onNotify: (message: string) => void
}) {
  const { data, addTask, toggleTask, deleteTask } = usePreview()
  const [filter, setFilter] = useState<Filter>('all')
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [time, setTime] = useState('')

  const today = todayISO()
  const stats = taskStats(data.tasks, today)

  const { pending, completed } = useMemo(() => {
    const list = data.tasks.filter((task) => task.date === today)
    return {
      pending: list
        .filter((task) => !task.completed)
        .sort(
          (a, b) =>
            (a.time ?? '99:99').localeCompare(b.time ?? '99:99') ||
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
        ),
      completed: list
        .filter((task) => task.completed)
        .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99')),
    }
  }, [data.tasks, today])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return

    addTask({ title, priority, time: time || undefined })
    setTitle('')
    setTime('')
    onNotify('Task added to today')
  }

  const handleDelete = (id: string) => {
    deleteTask(id)
    onNotify('Task deleted')
  }

  const visible = filter === 'pending' ? pending : filter === 'done' ? completed : []

  return (
    <Card className="p-5">
      <CardHeading
        title="Today's plan"
        description="One calm list for the day ahead."
        action={
          <Segmented
            label="Filter today's tasks"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: 'All' },
              { value: 'pending', label: 'To do' },
              { value: 'done', label: 'Done' },
            ]}
          />
        }
      />

      <form
        onSubmit={handleSubmit}
        className="mt-4 rounded-2xl border border-line/80 bg-lilac-50/40 p-2"
      >
        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Plus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lilac-500" />
            <input
              ref={inputRef}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Add a task for today…"
              aria-label="New task title"
              maxLength={140}
              className="h-10 w-full rounded-xl border border-transparent bg-white pl-9 pr-3 text-[13px] text-ink shadow-[0_1px_2px_rgba(34,28,51,0.04)] outline-none transition-all placeholder:text-muted focus:border-lilac-300 focus:ring-4 focus:ring-lilac-500/10"
            />
          </div>
          <Button type="submit" size="sm" className="h-10 shrink-0" disabled={!title.trim()}>
            Add
          </Button>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 px-0.5">
          <label className="sr-only" htmlFor="task-priority">
            Task priority
          </label>
          <select
            id="task-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as TaskPriority)}
            className="h-8 rounded-lg border border-line bg-white px-2 text-[11px] font-medium text-ink outline-none transition-colors focus:border-lilac-300"
          >
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>
          <label className="sr-only" htmlFor="task-time">
            Task time
          </label>
          <input
            id="task-time"
            type="time"
            value={time}
            onChange={(event) => setTime(event.target.value)}
            className="h-8 rounded-lg border border-line bg-white px-2 text-[11px] text-ink outline-none transition-colors focus:border-lilac-300"
          />
          <span className="ml-auto hidden text-[10px] text-muted sm:block">
            Saved on this device
          </span>
        </div>
      </form>

      <div className="mt-1 divide-y divide-line/60">
        {filter === 'all' ? (
          <>
            {pending.length > 0 ? (
              <div className="divide-y divide-line/60">
                {pending.map((task) => (
                  <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={handleDelete} />
                ))}
              </div>
            ) : null}

            {completed.length > 0 ? (
              <>
                <div className="flex items-center gap-3 py-2.5">
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Completed · {completed.length}
                  </span>
                  <span className="h-px flex-1 bg-line/80" />
                </div>
                <div className="divide-y divide-line/60">
                  {completed.map((task) => (
                    <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={handleDelete} />
                  ))}
                </div>
              </>
            ) : null}

            {pending.length === 0 && completed.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lilac-50 text-lilac-500">
                  <Inbox className="h-5 w-5" />
                </span>
                <p className="text-[13px] font-medium text-ink">A clear day</p>
                <p className="max-w-[240px] text-[11px] leading-relaxed text-muted">
                  Nothing is planned yet. Add one small task above and let that be enough to start.
                </p>
              </div>
            ) : null}
          </>
        ) : visible.length > 0 ? (
          <div className="divide-y divide-line/60">
            {visible.map((task) => (
              <TaskRow key={task.id} task={task} onToggle={toggleTask} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-[12.5px] font-medium text-ink">
              {filter === 'pending' ? 'Everything is done' : 'Nothing completed yet'}
            </p>
            <p className="mt-1 text-[11px] text-muted">
              {filter === 'pending'
                ? 'A lovely place to pause. Add something new, or simply rest.'
                : 'Completed tasks will appear here as you tick them off.'}
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-3 text-[11px] font-medium text-lilac-700 underline decoration-lilac-300 underline-offset-4 hover:text-lilac-800"
            >
              Show all tasks
            </button>
          </div>
        )}
      </div>

      <div className="mt-3 border-t border-line/70 pt-3">
        <div className="flex items-center justify-between text-[10.5px] text-muted">
          <span>
            {stats.done} of {stats.total} complete
          </span>
          <span className="font-medium text-ink">{stats.rate}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-lilac-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-lilac-300 to-lilac-600 transition-all duration-500"
            style={{ width: `${stats.rate}%` }}
          />
        </div>
      </div>
    </Card>
  )
}
