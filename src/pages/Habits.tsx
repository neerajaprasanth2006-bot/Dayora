import { useMemo, useState, type FormEvent } from 'react'
import {
  Check,
  Flame,
  Leaf,
  Moon,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { HabitGlyph } from '../components/app/HabitGlyph'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { HABIT_TONE_META } from '../lib/constants'
import { lastNDays, todayISO, weekdayShort } from '../lib/date'
import {
  habitConsistency,
  habitDoneOn,
  habitStreak,
  habitWeek,
  habitsDoneToday,
  weeklyHabitStats,
} from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import type { Habit, HabitIconName, HabitTone } from '../lib/types'
import { cn } from '../lib/utils'

const ICON_OPTIONS: Array<{ value: HabitIconName; label: string }> = [
  { value: 'water', label: 'Water' },
  { value: 'book', label: 'Book' },
  { value: 'move', label: 'Movement' },
  { value: 'moon', label: 'Sleep' },
  { value: 'pen', label: 'Journal' },
  { value: 'leaf', label: 'Nature' },
]

const TONE_OPTIONS: HabitTone[] = ['lilac', 'mint', 'sky', 'peach', 'blush', 'sand']

export default function HabitsPage() {
  const { data, saveHabit, deleteHabit, toggleHabit } = usePreview()
  const today = todayISO()
  const weekDates = useMemo(() => lastNDays(7, today), [today])
  const [toast, setToast] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [tone, setTone] = useState<HabitTone>('lilac')
  const [icon, setIcon] = useState<HabitIconName>('leaf')

  const doneToday = habitsDoneToday(data.habits, data.habitLogs, today)
  const todayRate = data.habits.length === 0 ? 0 : Math.round((doneToday / data.habits.length) * 100)
  const week = weeklyHabitStats(data.habits, data.habitLogs, today, 7)
  const month = habitConsistency(data.habits, data.habitLogs, today, 30)

  const resetForm = () => {
    setName('')
    setTone('lilac')
    setIcon('leaf')
    setEditingId(null)
  }

  const startEdit = (habit: Habit) => {
    setEditingId(habit.id)
    setName(habit.name)
    setTone(habit.tone)
    setIcon(habit.icon)
    document.getElementById('habit-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim()) return
    saveHabit({ id: editingId ?? undefined, name, tone, icon })
    setToast(editingId ? 'Habit updated' : 'Habit created')
    resetForm()
  }

  const handleDelete = (habit: Habit) => {
    deleteHabit(habit.id)
    if (editingId === habit.id) resetForm()
    setToast('Habit and its check-ins deleted')
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Grow"
        badge="Saved on this device"
        title={
          <>
            Build a <span className="italic text-gradient">gentle rhythm</span>.
          </>
        }
        description="Create the habits that matter to you, then check in each day. Your streak and consistency are calculated only from the days you actually saved."
        actions={
          <Button onClick={() => document.getElementById('habit-form')?.scrollIntoView({ behavior: 'smooth' })}>
            <Plus className="h-4 w-4" />
            New habit
          </Button>
        }
      />

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Today', value: `${todayRate}%`, hint: `${doneToday}/${data.habits.length} checked in` },
          { label: 'This week', value: `${week.rate}%`, hint: `${week.done}/${week.total} check-ins` },
          { label: 'Last 30 days', value: `${month.rate}%`, hint: 'Consistency' },
          { label: 'Active habits', value: String(data.habits.length), hint: data.habits.length ? 'Keep them small' : 'Create your first one' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            <p className="mt-1.5 text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">{stat.value}</p>
            <p className="mt-1.5 text-[10px] text-muted">{stat.hint}</p>
          </Card>
        ))}
      </section>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-5">
          {data.habits.length === 0 ? (
            <Card className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-lilac-50 text-lilac-500">
                <Leaf className="h-6 w-6" />
              </span>
              <h2 className="mt-3 text-[15px] font-semibold text-ink">Start with one small habit</h2>
              <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted">
                A habit can be as simple as drinking water, reading a page, or going to bed on time. Add it once and check in daily.
              </p>
            </Card>
          ) : (
            <Card className="p-4 sm:p-5">
              <CardHeading
                title="Your habits"
                description="Tap any day to change its check-in. The last seven days are shown."
                action={
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-peach-100 px-2.5 py-1 text-[10px] font-medium text-peach-700">
                    <Flame className="h-3 w-3" />
                    {doneToday}/{data.habits.length} today
                  </span>
                }
              />
              <div className="mt-4 space-y-3">
                {data.habits.map((habit) => {
                  const toneMeta = HABIT_TONE_META[habit.tone]
                  const done = habitDoneOn(data.habitLogs, habit.id, today)
                  const streak = habitStreak(data.habitLogs, habit.id, today)
                  const weekValues = habitWeek(data.habitLogs, habit.id, today)
                  return (
                    <div key={habit.id} className="rounded-2xl border border-line/80 bg-white p-3">
                      <div className="flex items-center gap-3">
                        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', toneMeta.tile)}>
                          <HabitGlyph name={habit.icon} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13px] font-medium text-ink">{habit.name}</p>
                          <p className="mt-0.5 text-[9.5px] text-muted">
                            {streak > 0 ? `${streak}-day streak` : 'No streak yet'} ·{' '}
                            {weekValues.filter(Boolean).length}/7 days this week
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            toggleHabit(habit.id, today)
                            setToast(done ? 'Check-in removed' : 'Habit checked in')
                          }}
                          aria-pressed={done}
                          aria-label={done ? `Uncheck ${habit.name} for today` : `Complete ${habit.name} for today`}
                          className={cn(
                            'grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all',
                            done
                              ? 'border-lilac-600 bg-lilac-600 text-white'
                              : 'border-line bg-white text-transparent hover:border-lilac-300 hover:bg-lilac-50 hover:text-lilac-400',
                          )}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(habit)}
                          aria-label={`Edit ${habit.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-lilac-50 hover:text-lilac-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(habit)}
                          aria-label={`Delete ${habit.name}`}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-blush-100 hover:text-blush-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 grid grid-cols-7 gap-1">
                        {weekDates.map((date, index) => {
                          const checked = weekValues[index]
                          return (
                            <button
                              key={date}
                              type="button"
                              onClick={() => toggleHabit(habit.id, date)}
                              aria-pressed={checked}
                              aria-label={`${weekdayShort(date)} ${checked ? 'completed' : 'not completed'} for ${habit.name}`}
                              className={cn(
                                'flex flex-col items-center gap-1 rounded-lg border py-1.5 text-[8.5px] transition-colors',
                                checked
                                  ? cn('border-transparent text-ink', toneMeta.soft)
                                  : 'border-line/70 bg-white text-muted hover:border-lilac-200 hover:bg-lilac-50/50',
                              )}
                            >
                              <span>{weekdayShort(date).slice(0, 1)}</span>
                              <span className={cn('h-2 w-2 rounded-full', checked ? toneMeta.dot : 'bg-line')} />
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            </Card>
          )}
        </div>

        <Card id="habit-form" className="h-fit scroll-mt-24 p-5">
          <CardHeading
            title={editingId ? 'Edit habit' : 'Create a habit'}
            description={editingId ? 'Rename it or change its colour and icon.' : 'Keep it specific and small enough to repeat.'}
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
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Habit name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={80}
                required
                placeholder="e.g. Read 10 pages"
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>

            <div>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Colour</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {TONE_OPTIONS.map((option) => {
                  const meta = HABIT_TONE_META[option]
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTone(option)}
                      aria-label={`Use ${option} colour`}
                      aria-pressed={tone === option}
                      className={cn(
                        'grid h-8 w-8 place-items-center rounded-full border-2 transition-transform',
                        tone === option ? 'border-ink scale-105' : 'border-transparent',
                      )}
                    >
                      <span className={cn('h-5 w-5 rounded-full', meta.dot)} />
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Icon</span>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {ICON_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setIcon(option.value)}
                    aria-pressed={icon === option.value}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-xl border px-2 py-2 text-[9.5px] transition-colors',
                      icon === option.value
                        ? 'border-lilac-300 bg-lilac-50 text-lilac-800'
                        : 'border-line bg-white text-muted hover:border-lilac-200',
                    )}
                  >
                    <HabitGlyph name={option.value} className="h-3.5 w-3.5" />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={!name.trim()}>
              {editingId ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Save changes' : 'Create habit'}
            </Button>
          </form>
          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted">
            <Moon className="mt-0.5 h-3 w-3 shrink-0 text-lilac-500" />
            A missed day does not erase your progress. Check-ins stay saved so your consistency is honest.
          </p>
        </Card>
      </div>
    </div>
  )
}
