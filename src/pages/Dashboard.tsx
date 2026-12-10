import { useCallback, useRef, useState, type ReactNode } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  HeartPulse,
  Info,
  Plus,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import { MOOD_OPTIONS, moodMeta } from '../lib/constants'
import {
  addDaysISO,
  formatLongDate,
  greetingForNow,
  lastNDays,
  pluralize,
  todayISO,
} from '../lib/date'
import {
  bestHabitStreak,
  habitDoneOn,
  habitsDoneToday,
  moodAverage,
  taskStats,
  weeklyHabitStats,
} from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import { cn } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { ProgressRing } from '../components/ui/ProgressRing'
import { Toast } from '../components/ui/Toast'
import { ResetPreviewModal } from '../components/app/ResetPreviewModal'
import { HabitsCard } from '../components/app/dashboard/HabitsCard'
import { MoodCard } from '../components/app/dashboard/MoodCard'
import { ProductivityCard } from '../components/app/dashboard/ProductivityCard'
import { QuickActionsCard } from '../components/app/dashboard/QuickActionsCard'
import { RecentDiaryCard } from '../components/app/dashboard/RecentDiaryCard'
import { SeasonBanner } from '../components/app/dashboard/SeasonBanner'
import { TodayTasksCard } from '../components/app/dashboard/TodayTasksCard'
import { UpcomingCard } from '../components/app/dashboard/UpcomingCard'

function StatCard({
  label,
  icon: Icon,
  iconClass,
  children,
  delayClass,
}: {
  label: string
  icon: LucideIcon
  iconClass: string
  children: ReactNode
  delayClass?: string
}) {
  return (
    <div
      className={cn(
        'animate-rise rounded-3xl border border-line bg-white p-4 shadow-soft sm:p-5',
        delayClass,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        <span className={cn('grid h-7 w-7 place-items-center rounded-lg', iconClass)}>
          <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      </div>
      {children}
    </div>
  )
}

function TrendPill({ delta, label }: { delta: number; label: string }) {
  if (delta === 0) {
    return <p className="mt-2 text-[9.5px] text-muted">No change {label}</p>
  }
  const positive = delta > 0
  return (
    <p
      className={cn(
        'mt-2 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium',
        positive ? 'bg-mint-100 text-mint-700' : 'bg-blush-100 text-blush-700',
      )}
    >
      {positive ? (
        <ArrowUpRight className="h-2.5 w-2.5" />
      ) : (
        <ArrowDownRight className="h-2.5 w-2.5" />
      )}
      {positive ? '+' : ''}
      {delta} pts <span className="font-normal">{label}</span>
    </p>
  )
}

export default function Dashboard() {
  const { data } = usePreview()
  const [toast, setToast] = useState<string | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const taskInputRef = useRef<HTMLInputElement>(null)
  const habitsRef = useRef<HTMLDivElement>(null)
  const moodRef = useRef<HTMLDivElement>(null)

  const notify = useCallback((message: string) => setToast(message), [])
  const clearToast = useCallback(() => setToast(null), [])

  const today = todayISO()
  const firstName = data.profile.firstName
  const stats = taskStats(data.tasks, today)
  const habitsLeft = data.habits.length - habitsDoneToday(data.habits, data.habitLogs, today)
  const week = weeklyHabitStats(data.habits, data.habitLogs, today, 7)
  const previousWeek = weeklyHabitStats(
    data.habits,
    data.habitLogs,
    addDaysISO(today, -7),
    7,
  )
  const best = bestHabitStreak(data.habits, data.habitLogs, today)
  const todayMood = data.moods.find((mood) => mood.date === today)
  const todayMoodMeta = moodMeta(todayMood?.score)
  const averageMood = moodAverage(data.moods, today, 14)

  const weekSpark = lastNDays(7, today).map((date) => ({
    date,
    count: data.habits.filter((habit) => habitDoneOn(data.habitLogs, habit.id, date)).length,
  }))
  const maxHabitCount = Math.max(1, data.habits.length)

  const summary =
    data.tasks.length === 0 && data.habits.length === 0 && data.moods.length === 0
      ? 'A fresh workspace. Add one small task or habit whenever you are ready — there is no rush.'
      : stats.pending === 0 && habitsLeft === 0
        ? 'Your tasks and habits are clear. Make room for something restorative.'
        : stats.pending === 0
          ? `Your task list is clear — ${pluralize(habitsLeft, 'habit check-in')} still waiting today.`
          : habitsLeft === 0
            ? `${pluralize(stats.pending, 'task')} left to shape your day. All habits are already checked in.`
            : `${pluralize(stats.pending, 'task')} and ${pluralize(habitsLeft, 'habit check-in')} are waiting. Keep it gentle — one small step at a time.`

  const focusTaskInput = () => {
    taskInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => taskInputRef.current?.focus({ preventScroll: true }), 300)
  }

  return (
    <div className="mx-auto w-full max-w-[1240px]">
      <Toast message={toast} onDone={clearToast} />

      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-lilac-800">
            <span className="h-1.5 w-1.5 rounded-full bg-lilac-500" />
            {formatLongDate(today)}
            <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[8.5px] font-medium normal-case tracking-normal text-muted">
              Saved on this device
            </span>
          </div>
          <h1 className="mt-2 font-display text-[38px] leading-[1.02] tracking-[-0.02em] text-ink sm:text-[46px]">
            {greetingForNow()}, <span className="text-gradient">{firstName}</span>.
          </h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">{summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => habitsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
          >
            <Flame className="h-4 w-4 text-lilac-600" />
            Habit check-in
          </Button>
          <Button onClick={focusTaskInput}>
            <Plus className="h-4 w-4" />
            New task
          </Button>
        </div>
      </header>

      <SeasonBanner />

      <section
        aria-label="Today at a glance"
        className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard label="Completion today" icon={CheckCircle2} iconClass="bg-lilac-100 text-lilac-700">
          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {stats.rate}%
              </p>
              <p className="mt-1.5 text-[10.5px] text-muted">
                {stats.done} of {stats.total} tasks complete
              </p>
              <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-lilac-50 px-1.5 py-0.5 text-[9.5px] font-medium text-lilac-800">
                {stats.pending} open <span className="font-normal text-muted">today</span>
              </p>
            </div>
            <ProgressRing value={stats.rate} size={52} stroke={5.5}>
              <span className="text-[9.5px] font-semibold tabular-nums text-lilac-800">
                {stats.done}/{stats.total}
              </span>
            </ProgressRing>
          </div>
        </StatCard>

        <StatCard label="Habits · 7 days" icon={Flame} iconClass="bg-peach-100 text-peach-700" delayClass="anim-d1">
          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {week.rate}%
              </p>
              <p className="mt-1.5 text-[10.5px] text-muted">
                {week.done} of {week.total} check-ins
              </p>
              <TrendPill delta={week.rate - previousWeek.rate} label="vs last week" />
            </div>
            <div className="flex h-10 items-end gap-1" aria-hidden="true">
              {weekSpark.map((day) => (
                <span
                  key={day.date}
                  title={`${day.count} of ${data.habits.length} habits`}
                  className={cn(
                    'w-1.5 rounded-full',
                    day.count === 0 ? 'bg-line' : 'bg-gradient-to-t from-lilac-300 to-lilac-500',
                    day.date === today && 'ring-1 ring-lilac-300 ring-offset-1',
                  )}
                  style={{
                    height: `${Math.max(6, (day.count / maxHabitCount) * 40)}px`,
                  }}
                />
              ))}
            </div>
          </div>
        </StatCard>

        <StatCard label="Best streak" icon={Sparkles} iconClass="bg-mint-100 text-mint-700" delayClass="anim-d2">
          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[30px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">
                {best.streak} <span className="text-[13px] font-medium text-muted">days</span>
              </p>
              <p className="mt-1.5 truncate text-[10.5px] text-muted">
                {best.habit ? best.habit.name : 'Check in to start a streak'}
              </p>
              <p className="mt-2 text-[9.5px] text-muted">Longest active rhythm</p>
            </div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-peach-100 to-blush-100 text-peach-700">
              <Flame className="h-5 w-5" strokeWidth={1.8} />
            </span>
          </div>
        </StatCard>

        <StatCard label="Mood today" icon={HeartPulse} iconClass="bg-blush-100 text-blush-700" delayClass="anim-d3">
          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-ink">
                {todayMoodMeta?.label ?? 'Not logged'}
              </p>
              <p className="mt-1.5 text-[10.5px] text-muted">
                {todayMood ? `${todayMood.score} of 5 today` : 'Tap below to check in'}
              </p>
              <p className="mt-2 text-[9.5px] text-muted">
                14-day average {averageMood.toFixed(1)} / 5
              </p>
            </div>
            <div className="flex shrink-0 items-end gap-1" aria-hidden="true">
              {MOOD_OPTIONS.map((mood) => {
                const active = (todayMood?.score ?? 0) >= mood.score
                return (
                  <span
                    key={mood.score}
                    className="h-1.5 w-1.5 rounded-full transition-colors"
                    style={{ backgroundColor: active ? mood.hex : '#ebe6f4' }}
                  />
                )
              })}
            </div>
          </div>
        </StatCard>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <TodayTasksCard inputRef={taskInputRef} onNotify={notify} />
          <ProductivityCard />
          <RecentDiaryCard />
        </div>

        <div className="min-w-0 space-y-5">
          <div ref={habitsRef} className="scroll-mt-24">
            <HabitsCard />
          </div>
          <div ref={moodRef} className="scroll-mt-24">
            <MoodCard onNotify={notify} />
          </div>
          <UpcomingCard />
          <QuickActionsCard
            onAddTask={focusTaskInput}
            onLogMood={() => moodRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            onCheckHabits={() =>
              habitsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            onReset={() => setResetOpen(true)}
          />
        </div>
      </div>

      <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line/70 bg-white/60 px-4 py-3 text-[10.5px] leading-relaxed text-muted">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lilac-500" />
        <p>
          Every number on this dashboard is calculated from the records saved in this
          browser — nothing is randomised. Sign in and connect Supabase in Settings to sync the
          diary to a private account.
        </p>
      </div>

      <ResetPreviewModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onReset={() => notify('Workspace cleared')}
      />
    </div>
  )
}
