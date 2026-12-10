import { useMemo, useState, type FormEvent } from 'react'
import {
  CalendarDays,
  Check,
  Minus,
  Pencil,
  Plus,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Segmented } from '../components/ui/Segmented'
import { Toast } from '../components/ui/Toast'
import { formatShortDate, relativeDay, todayISO } from '../lib/date'
import { usePreview } from '../lib/preview-store'
import type { Goal, GoalHorizon } from '../lib/types'
import { cn } from '../lib/utils'

type HorizonFilter = 'all' | GoalHorizon

const HORIZON_META: Record<GoalHorizon, { label: string; tile: string; dot: string }> = {
  daily: { label: 'Daily', tile: 'bg-blush-100 text-blush-700', dot: 'bg-blush-500' },
  weekly: { label: 'Weekly', tile: 'bg-lilac-100 text-lilac-700', dot: 'bg-lilac-500' },
  monthly: { label: 'Monthly', tile: 'bg-mint-100 text-mint-700', dot: 'bg-mint-500' },
}

export default function GoalsPage() {
  const { data, saveGoal, deleteGoal, setGoalProgress } = usePreview()
  const today = todayISO()
  const [filter, setFilter] = useState<HorizonFilter>('all')
  const [toast, setToast] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [horizon, setHorizon] = useState<GoalHorizon>('weekly')
  const [target, setTarget] = useState('5')
  const [progress, setProgress] = useState('0')
  const [due, setDue] = useState('')

  const goals = useMemo(
    () =>
      [...data.goals].sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) ||
          (a.due ?? '9999-12-31').localeCompare(b.due ?? '9999-12-31'),
      ),
    [data.goals],
  )
  const visible = filter === 'all' ? goals : goals.filter((goal) => goal.horizon === filter)
  const completed = data.goals.filter((goal) => goal.completed).length
  const active = data.goals.length - completed
  const completionRate = data.goals.length === 0 ? 0 : Math.round((completed / data.goals.length) * 100)

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setHorizon('weekly')
    setTarget('5')
    setProgress('0')
    setDue('')
  }

  const startEdit = (goal: Goal) => {
    setEditingId(goal.id)
    setTitle(goal.title)
    setHorizon(goal.horizon)
    setTarget(String(goal.target))
    setProgress(String(goal.progress))
    setDue(goal.due ?? '')
    document.getElementById('goal-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim()) return
    const parsedTarget = Math.max(1, Number(target) || 1)
    saveGoal({
      id: editingId ?? undefined,
      title,
      horizon,
      target: parsedTarget,
      progress: Math.min(parsedTarget, Math.max(0, Number(progress) || 0)),
      due: due || undefined,
    })
    setToast(editingId ? 'Goal updated' : 'Goal created')
    resetForm()
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Grow"
        badge="Saved on this device"
        title={
          <>
            Turn intentions into <span className="italic text-gradient">progress</span>.
          </>
        }
        description="Create daily, weekly or monthly goals and update them as you go. Every percentage below comes from the progress you saved."
        actions={
          <Button onClick={() => document.getElementById('goal-form')?.scrollIntoView({ behavior: 'smooth' })}>
            <Plus className="h-4 w-4" />
            New goal
          </Button>
        }
      />

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total goals', value: String(data.goals.length) },
          { label: 'Active', value: String(active) },
          { label: 'Completed', value: String(completed) },
          { label: 'Completion rate', value: `${completionRate}%` },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">{stat.value}</p>
          </Card>
        ))}
      </section>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <Card className="p-5">
          <CardHeading
            title="Your goals"
            description={data.goals.length === 0 ? 'No goals saved yet.' : 'Update progress with the controls on each goal.'}
            action={
              <Segmented
                label="Filter goals"
                value={filter}
                onChange={setFilter}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'daily', label: 'Daily' },
                  { value: 'weekly', label: 'Weekly' },
                  { value: 'monthly', label: 'Monthly' },
                ]}
              />
            }
          />

          <div className="mt-4 space-y-3">
            {visible.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-lilac-50/30 px-4 py-12 text-center">
                <Target className="mx-auto h-6 w-6 text-lilac-400" />
                <p className="mt-2 text-[13px] font-medium text-ink">
                  {data.goals.length === 0 ? 'A fresh goal starts here' : 'No goals in this horizon'}
                </p>
                <p className="mt-1 text-[10.5px] text-muted">
                  {data.goals.length === 0
                    ? 'Choose something meaningful and give it a number you can measure.'
                    : 'Try another filter or create a new goal for this horizon.'}
                </p>
              </div>
            ) : (
              visible.map((goal) => {
                const meta = HORIZON_META[goal.horizon]
                const percent = Math.round((goal.progress / goal.target) * 100)
                return (
                  <div
                    key={goal.id}
                    className={cn(
                      'rounded-2xl border border-line/80 bg-white p-3.5',
                      goal.completed && 'border-mint-200 bg-mint-50/30',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span className={cn('mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl', meta.tile)}>
                        <Target className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className={cn('text-[13px] font-medium leading-snug text-ink', goal.completed && 'text-muted line-through')}>
                            {goal.title}
                          </p>
                          <span className={cn('rounded-full px-1.5 py-0.5 text-[8.5px] font-medium', meta.tile)}>{meta.label}</span>
                          {goal.completed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-mint-100 px-1.5 py-0.5 text-[8.5px] font-medium text-mint-700">
                              <Check className="h-2.5 w-2.5" /> Done
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[9.5px] text-muted">
                          <span>{goal.progress} of {goal.target} · {percent}%</span>
                          {goal.due ? (
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays className="h-2.5 w-2.5" />
                              {relativeDay(goal.due, today)} · {formatShortDate(goal.due)}
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-lilac-100">
                          <div
                            className={cn('h-full rounded-full transition-all duration-300', goal.completed ? 'bg-mint-500' : 'bg-gradient-to-r from-lilac-300 to-lilac-600')}
                            style={{ width: `${Math.min(100, percent)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setGoalProgress(goal.id, goal.progress - 1)}
                          disabled={goal.progress <= 0}
                          aria-label={`Decrease progress for ${goal.title}`}
                          className="grid h-7 w-7 place-items-center rounded-full border border-line text-muted transition-colors hover:bg-lilac-50 hover:text-ink disabled:opacity-40"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setGoalProgress(goal.id, goal.progress + 1)
                            if (goal.progress + 1 >= goal.target) setToast('Goal completed')
                          }}
                          disabled={goal.completed}
                          aria-label={`Increase progress for ${goal.title}`}
                          className="grid h-7 w-7 place-items-center rounded-full border border-line text-muted transition-colors hover:bg-lilac-50 hover:text-ink disabled:opacity-40"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(goal)}
                          aria-label={`Edit ${goal.title}`}
                          className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-lilac-50 hover:text-lilac-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteGoal(goal.id)
                            if (editingId === goal.id) resetForm()
                            setToast('Goal deleted')
                          }}
                          aria-label={`Delete ${goal.title}`}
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

        <Card id="goal-form" className="h-fit scroll-mt-24 p-5">
          <CardHeading
            title={editingId ? 'Edit goal' : 'Create a goal'}
            description={editingId ? 'Adjust the target, progress or deadline.' : 'Give it a target you can count.'}
            action={
              editingId ? (
                <Button variant="ghost" size="sm" onClick={resetForm}>
                  <X className="h-3.5 w-3.5" /> Cancel
                </Button>
              ) : null
            }
          />
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Goal</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={120}
                required
                placeholder="What are you working toward?"
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Horizon</span>
              <select
                value={horizon}
                onChange={(event) => setHorizon(event.target.value as GoalHorizon)}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Progress</span>
                <input
                  type="number"
                  min={0}
                  value={progress}
                  onChange={(event) => setProgress(event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
                />
              </label>
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Target</span>
                <input
                  type="number"
                  min={1}
                  value={target}
                  onChange={(event) => setTarget(event.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Deadline (optional)</span>
              <input
                type="date"
                value={due}
                onChange={(event) => setDue(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
              />
            </label>
            <Button type="submit" className="w-full" disabled={!title.trim()}>
              {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Save changes' : 'Create goal'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
