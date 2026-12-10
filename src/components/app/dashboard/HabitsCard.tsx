import { Check, Flame, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { HABIT_TONE_META } from '../../../lib/constants'
import { lastNDays, todayISO, weekdayShort } from '../../../lib/date'
import {
  habitConsistency,
  habitDoneOn,
  habitStreak,
  habitWeek,
  habitsDoneToday,
} from '../../../lib/metrics'
import { usePreview } from '../../../lib/preview-store'
import { cn } from '../../../lib/utils'
import { Card, CardHeading } from '../../../components/ui/Card'
import { HabitGlyph } from '../HabitGlyph'

export function HabitsCard() {
  const { data, toggleHabit } = usePreview()
  const today = todayISO()
  const habits = data.habits
  const logs = data.habitLogs

  const consistency = habitConsistency(habits, logs, today, 30)
  const doneToday = habitsDoneToday(habits, logs, today)
  const todayRate = habits.length === 0 ? 0 : Math.round((doneToday / habits.length) * 100)
  const weekDates = lastNDays(7, today)

  return (
    <Card className="p-5">
      <CardHeading
        title="Habit rhythm"
        description="Small check-ins, kept daily."
        action={
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-lilac-50 px-2.5 py-1 text-[10px] font-medium text-lilac-800"
            title="Consistency over the last 30 days"
          >
            <Flame className="h-3 w-3 text-lilac-600" />
            {consistency.rate}% · 30d
          </span>
        }
      />

      <div className="mt-3 space-y-0.5">
        {habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-lilac-50/40 px-4 py-6 text-center">
            <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-white text-lilac-700 shadow-soft">
              <Flame className="h-4 w-4" strokeWidth={1.8} />
            </span>
            <p className="mt-2 text-[11.5px] font-medium text-ink">No habits yet</p>
            <p className="mt-0.5 text-[10.5px] text-muted">Start with one small thing you can repeat.</p>
            <Link
              to="/app/habits"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-lilac-800 hover:underline"
            >
              <Plus className="h-3 w-3" />
              Create a habit
            </Link>
          </div>
        ) : (
          habits.map((habit) => {
          const tone = HABIT_TONE_META[habit.tone]
          const done = habitDoneOn(logs, habit.id, today)
          const week = habitWeek(logs, habit.id, today)
          const streak = habitStreak(logs, habit.id, today)

          return (
            <div
              key={habit.id}
              className="group flex items-center gap-2.5 rounded-2xl px-1.5 py-2 transition-colors hover:bg-lilac-50/60"
            >
              <span
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-[1.03]',
                  tone.tile,
                )}
              >
                <HabitGlyph name={habit.icon} className="h-3.5 w-3.5" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium leading-tight text-ink">
                  {habit.name}
                </p>
                <p className="mt-0.5 text-[9.5px] text-muted">
                  {streak > 0 ? `${streak}-day streak` : 'Start a new streak'}
                </p>
              </div>

              <div className="hidden shrink-0 items-center gap-[3px] sm:flex" aria-hidden="true">
                {week.map((weekDone, index) => (
                  <span
                    key={weekDates[index]}
                    title={`${weekdayShort(weekDates[index])} · ${weekDone ? 'done' : 'not done'}`}
                    className={cn(
                      'h-1.5 w-1.5 rounded-full transition-colors',
                      weekDone ? tone.dot : 'bg-line',
                      index === week.length - 1 && 'ring-2 ring-white ring-offset-1 ring-offset-transparent',
                    )}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => toggleHabit(habit.id)}
                aria-pressed={done}
                aria-label={done ? `Uncheck ${habit.name} for today` : `Complete ${habit.name} for today`}
                className={cn(
                  'grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-200',
                  done
                    ? 'border-lilac-600 bg-lilac-600 text-white shadow-[0_6px_14px_-8px_rgba(108,71,207,0.9)]'
                    : 'border-line bg-white text-transparent hover:border-lilac-300 hover:bg-lilac-50 hover:text-lilac-400',
                )}
              >
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </button>
            </div>
          )
          })
        )}
      </div>

      <div className="mt-3 border-t border-line/70 pt-3">
        <div className="flex items-center justify-between text-[10.5px] text-muted">
          <span>
            {doneToday} of {habits.length} checked in today
          </span>
          <span className="font-medium text-ink">{todayRate}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-lilac-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-lilac-300 to-lilac-600 transition-all duration-500"
            style={{ width: `${todayRate}%` }}
          />
        </div>
      </div>
    </Card>
  )
}
