import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  Flame,
  HeartPulse,
  KeyRound,
  ListChecks,
  Lock,
  Server,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wand2,
} from 'lucide-react'
import { BrandMark, Wordmark } from '../components/brand/Brand'
import { ProgressRing } from '../components/ui/ProgressRing'
import { buttonStyles } from '../components/ui/Button'
import { MOOD_OPTIONS, moodMeta, PRIORITY_META } from '../lib/constants'
import { formatLongDate, lastNDays, todayISO, weekdayShort } from '../lib/date'
import {
  bestHabitStreak,
  habitDoneOn,
  habitsDoneToday,
  taskStats,
  weeklyHabitStats,
} from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import { cn } from '../lib/utils'

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Inside Dayora', href: '#inside' },
  { label: 'AI companion', href: '#ai' },
  { label: 'Privacy', href: '#privacy' },
]

const FEATURES: Array<{
  title: string
  description: string
  category: string
  icon: typeof ListChecks
  tone: string
}> = [
  {
    title: 'Daily planner',
    description: 'A focused list for today, with priorities, notes, due times and calm filters.',
    category: 'Plan',
    icon: ListChecks,
    tone: 'bg-lilac-100 text-lilac-700',
  },
  {
    title: 'Monthly calendar',
    description: 'Events, important dates and deadlines in one clear, breathable month view.',
    category: 'Plan',
    icon: CalendarDays,
    tone: 'bg-sky-100 text-sky-700',
  },
  {
    title: 'Digital diary',
    description: 'A private place to write, attach a mood and search your history by date.',
    category: 'Reflect',
    icon: BookOpen,
    tone: 'bg-blush-100 text-blush-700',
  },
  {
    title: 'Habit tracker',
    description: 'Daily check-ins, honest streaks and a calendar that shows real consistency.',
    category: 'Grow',
    icon: Flame,
    tone: 'bg-peach-100 text-peach-700',
  },
  {
    title: 'Goals',
    description: 'Daily, weekly and monthly goals with progress you can actually see.',
    category: 'Grow',
    icon: Target,
    tone: 'bg-mint-100 text-mint-700',
  },
  {
    title: 'Mood tracker',
    description: 'One gentle check-in a day — and patterns you can learn from over time.',
    category: 'Reflect',
    icon: HeartPulse,
    tone: 'bg-sand-100 text-sand-700',
  },
  {
    title: 'Analytics',
    description: 'Charts drawn only from records you saved. Never random, never invented.',
    category: 'Understand',
    icon: BarChart3,
    tone: 'bg-lilac-100 text-lilac-700',
  },
  {
    title: 'AI companion',
    description: 'A local companion that drafts focus plans and weekly reviews from your saved records.',
    category: 'Assist',
    icon: Sparkles,
    tone: 'bg-sky-100 text-sky-700',
  },
]

function SectionIntro({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow: string
  title: ReactNode
  description: string
  align?: 'center' | 'left'
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      <p
        className={cn(
          'inline-flex items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-lilac-800',
        )}
      >
        <span className="h-px w-5 bg-lilac-300" />
        {eyebrow}
        <span className="h-px w-5 bg-lilac-300" />
      </p>
      <h2 className="mt-3 font-display text-[34px] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[44px]">
        {title}
      </h2>
      <p className="mt-3 text-[12.5px] leading-relaxed text-muted sm:text-[13px]">{description}</p>
    </div>
  )
}

function HeroPreview() {
  const { data } = usePreview()
  const today = todayISO()
  const stats = taskStats(data.tasks, today)
  const habitsDone = habitsDoneToday(data.habits, data.habitLogs, today)
  const streak = bestHabitStreak(data.habits, data.habitLogs, today)
  const weekRate = weeklyHabitStats(data.habits, data.habitLogs, today, 7)
  const todayMood = data.moods.find((mood) => mood.date === today)
  const todayMoodMeta = moodMeta(todayMood?.score)

  const previewTasks = [...data.tasks.filter((task) => task.date === today)]
    .sort((a, b) => Number(a.completed) - Number(b.completed))
    .slice(0, 4)

  const weekBars = lastNDays(7, today).map((date) => ({
    date,
    done: taskStats(data.tasks, date).done,
  }))
  const maxBar = Math.max(1, ...weekBars.map((bar) => bar.done))

  return (
    <div className="relative mx-auto w-full max-w-[540px] animate-rise anim-d2 lg:mr-0">
      <div
        aria-hidden="true"
        className="absolute -inset-5 -z-10 rounded-[46px] bg-gradient-to-br from-lilac-200/60 via-white/10 to-blush-100/70 blur-2xl"
      />

      <div className="relative animate-floaty-slow rounded-[30px] border border-white/80 bg-white p-4 shadow-[0_44px_90px_-44px_rgba(74,51,137,0.55)] ring-1 ring-lilac-100/70 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark className="h-8 w-8" />
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold leading-tight text-ink">
                Good morning, {data.profile.firstName}
              </p>
              <p className="text-[9px] text-muted">{formatLongDate(today)}</p>
            </div>
          </div>
          <span className="rounded-full bg-lilac-50 px-2 py-1 text-[8.5px] font-medium uppercase tracking-wider text-lilac-700">
            Live
          </span>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-[1.12fr_0.88fr]">
          <div className="rounded-2xl border border-line/80 bg-lilac-50/40 p-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold text-ink">Today&apos;s plan</p>
              <span className="text-[9px] font-medium text-muted">
                {stats.done} / {stats.total}
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              {previewTasks.map((task) => {
                const priority = PRIORITY_META[task.priority]
                return (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 rounded-xl bg-white/80 px-2 py-1.5"
                  >
                    <span
                      className={cn(
                        'grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border',
                        task.completed
                          ? 'border-lilac-500 bg-lilac-500 text-white'
                          : 'border-[#d9d1ea] bg-white text-transparent',
                      )}
                    >
                      <Check className="h-2 w-2" strokeWidth={3.5} />
                    </span>
                    <p
                      className={cn(
                        'min-w-0 flex-1 truncate text-[9.5px] font-medium text-ink',
                        task.completed && 'text-muted line-through',
                      )}
                    >
                      {task.title}
                    </p>
                    <span className={cn('h-1 w-1 shrink-0 rounded-full', priority.dot)} />
                  </div>
                )
              })}
              {previewTasks.length === 0 ? (
                <p className="py-4 text-center text-[10px] text-muted">A clear day ahead.</p>
              ) : null}
            </div>
            <div className="mt-2.5">
              <div className="flex items-center justify-between text-[8.5px] text-muted">
                <span>Daily completion</span>
                <span className="font-medium text-ink">{stats.rate}%</span>
              </div>
              <div className="mt-1 h-1 overflow-hidden rounded-full bg-lilac-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lilac-300 to-lilac-600"
                  style={{ width: `${stats.rate}%` }}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5 rounded-2xl border border-line/80 bg-white p-2.5">
              <ProgressRing value={stats.rate} size={48} stroke={5}>
                <span className="text-[9px] font-semibold tabular-nums text-lilac-800">
                  {stats.rate}%
                </span>
              </ProgressRing>
              <div className="min-w-0">
                <p className="text-[9.5px] font-semibold text-ink">Daily focus</p>
                <p className="mt-0.5 text-[8.5px] leading-tight text-muted">
                  {stats.done} of {stats.total} tasks done
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-line/80 bg-white p-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[9.5px] font-semibold text-ink">Habits</p>
                <span className="text-[8.5px] text-muted">
                  {habitsDone} / {data.habits.length}
                </span>
              </div>
              <div className="mt-1.5 space-y-1">
                {data.habits.slice(0, 3).map((habit) => {
                  const done = habitDoneOn(data.habitLogs, habit.id, today)
                  return (
                    <div key={habit.id} className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'grid h-3 w-3 shrink-0 place-items-center rounded-full border',
                          done
                            ? 'border-lilac-500 bg-lilac-500 text-white'
                            : 'border-[#ded6ee] text-transparent',
                        )}
                      >
                        <Check className="h-1.5 w-1.5" strokeWidth={4} />
                      </span>
                      <span className="truncate text-[8.5px] text-muted">{habit.name}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-[1.15fr_0.85fr] gap-2.5">
          <div className="rounded-2xl border border-line/80 bg-white p-3">
            <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-muted">
              This week
            </p>
            <div className="mt-2 flex h-12 items-end gap-1.5" aria-hidden="true">
              {weekBars.map((bar) => (
                <div key={bar.date} className="flex flex-1 flex-col items-center gap-1">
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-lilac-200 to-lilac-500"
                    style={{ height: `${Math.max(5, (bar.done / maxBar) * 38)}px` }}
                  />
                  <span className="text-[6.5px] text-muted">{weekdayShort(bar.date)[0]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line/80 bg-white p-3">
            <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-muted">
              Mood
            </p>
            <p className="mt-1 text-[11px] font-semibold text-ink">
              {todayMoodMeta?.label ?? 'Not logged'}
            </p>
            <div className="mt-1.5 flex gap-1" aria-hidden="true">
              {MOOD_OPTIONS.map((mood) => (
                <span
                  key={mood.score}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    backgroundColor:
                      (todayMood?.score ?? 0) >= mood.score ? mood.hex : '#ebe6f4',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -right-2 -top-4 hidden animate-floaty items-center gap-2 rounded-2xl border border-line bg-white/95 px-3 py-2 shadow-lift backdrop-blur sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-peach-100 text-peach-700">
          <Flame className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[8.5px] text-muted">Habit streak</p>
          <p className="text-[10.5px] font-semibold text-ink">{streak.streak} days strong</p>
        </div>
      </div>

      <div className="absolute -bottom-4 -left-2 hidden animate-floaty-slow items-center gap-2 rounded-2xl border border-line bg-white/95 px-3 py-2 shadow-lift backdrop-blur sm:flex">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-mint-100 text-mint-700">
          <TrendingUp className="h-3.5 w-3.5" />
        </span>
        <div>
          <p className="text-[8.5px] text-muted">Habit consistency</p>
          <p className="text-[10.5px] font-semibold text-ink">{weekRate.rate}% this week</p>
        </div>
      </div>

      <p className="mt-7 text-center text-[9.5px] text-muted sm:mt-6">
        Live · your saved records update this card
      </p>
    </div>
  )
}

function InsideShowcase() {
  const habitRows = [
    { label: 'Hydration', color: '#7fb4ec' },
    { label: 'Read 30 min', color: '#b099fa' },
    { label: 'Move body', color: '#7fc4b6' },
    { label: 'Screens off', color: '#f0b98f' },
    { label: 'Journal', color: '#e9a3c3' },
  ]

  return (
    <section id="inside" className="scroll-mt-24 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionIntro
          eyebrow="Inside the workspace"
          title={
            <>
              A calmer interface for
              <br />
              <span className="italic text-gradient">fuller days.</span>
            </>
          }
          description="Thoughtful details — soft surfaces, honest numbers and respectful defaults. Nothing shouts for attention; everything is where you expect it."
        />

        <div className="mt-12 grid gap-3 lg:grid-cols-3">
          <article className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-lilac-50 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-700">
                Planner
              </span>
              <span className="text-[9px] text-muted">Example</span>
            </div>
            <h3 className="mt-4 font-display text-[25px] leading-tight text-ink">
              A list that feels light
            </h3>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              Priorities, times and notes stay quiet until you need them.
            </p>
            <div className="mt-4 rounded-2xl border border-line/80 bg-lilac-50/40 p-3">
              {[
                { title: 'Finish the dashboard polish', done: true, priority: 'high' as const },
                { title: 'Weekly planning with the team', done: true, priority: 'high' as const },
                { title: 'Write the launch note', done: false, priority: 'medium' as const },
                { title: 'Strength session', done: false, priority: 'medium' as const },
              ].map((task) => (
                <div key={task.title} className="flex items-center gap-2 border-b border-white/70 py-1.5 last:border-0">
                  <span
                    className={cn(
                      'grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border',
                      task.done
                        ? 'border-lilac-500 bg-lilac-500 text-white'
                        : 'border-[#d9d1ea] bg-white text-transparent',
                    )}
                  >
                    <Check className="h-2 w-2" strokeWidth={3.5} />
                  </span>
                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate text-[10px] text-ink',
                      task.done && 'text-muted line-through',
                    )}
                  >
                    {task.title}
                  </span>
                  <span
                    className={cn('h-1 w-1 rounded-full', PRIORITY_META[task.priority].dot)}
                  />
                </div>
              ))}
            </div>
            <p className="mt-3 text-center text-[9px] text-muted">
              Illustration of the planner interface
            </p>
          </article>

          <article className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-peach-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-peach-700">
                Habits
              </span>
              <span className="text-[9px] text-muted">Example</span>
            </div>
            <h3 className="mt-4 font-display text-[25px] leading-tight text-ink">
              Consistency, visible
            </h3>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              See the rhythm behind the routine — one small square at a time.
            </p>
            <div className="mt-5 space-y-2.5">
              {habitRows.map((row, rowIndex) => (
                <div key={row.label} className="flex items-center gap-2">
                  <span className="w-[64px] shrink-0 truncate text-[8.5px] text-muted">
                    {row.label}
                  </span>
                  <div className="flex flex-1 gap-[3px]">
                    {Array.from({ length: 14 }).map((_, column) => {
                      const filled = (rowIndex * 3 + column * 5) % 9 < 6
                      return (
                        <span
                          key={column}
                          className="h-3 flex-1 rounded-[3px]"
                          style={{
                            backgroundColor: filled ? row.color : '#f2eef9',
                            opacity: filled ? (column % 4 === 0 ? 0.6 : 1) : 1,
                          }}
                        />
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-[9px] text-muted">
              <span>Last 14 days</span>
              <span className="inline-flex items-center gap-1 font-medium text-peach-700">
                <Flame className="h-2.5 w-2.5" /> 14-day streak
              </span>
            </div>
            <p className="mt-3 text-center text-[9px] text-muted">
              Illustration of a habit calendar
            </p>
          </article>

          <article className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-mint-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-mint-700">
                Insight
              </span>
              <span className="text-[9px] text-muted">Example</span>
            </div>
            <h3 className="mt-4 font-display text-[25px] leading-tight text-ink">
              Growth you can feel
            </h3>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
              Gentle charts show the direction of travel, not a score to chase.
            </p>
            <div className="mt-4 rounded-2xl border border-line/80 bg-gradient-to-b from-lilac-50/60 to-white p-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-[8.5px] uppercase tracking-[0.12em] text-muted">
                    Weekly focus
                  </p>
                  <p className="mt-1 text-[20px] font-semibold leading-none text-ink">82%</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-mint-100 px-2 py-0.5 text-[8.5px] font-medium text-mint-700">
                  <TrendingUp className="h-2.5 w-2.5" /> up
                </span>
              </div>
              <svg viewBox="0 0 320 110" className="mt-2 h-[100px] w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="landingInsightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9578f5" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#9578f5" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 88 C 28 84, 42 66, 66 70 S 104 46, 126 54 S 166 34, 188 42 S 232 18, 256 26 S 298 12, 320 16 L320 110 L0 110 Z"
                  fill="url(#landingInsightFill)"
                />
                <path
                  d="M0 88 C 28 84, 42 66, 66 70 S 104 46, 126 54 S 166 34, 188 42 S 232 18, 256 26 S 298 12, 320 16"
                  fill="none"
                  stroke="#7f5ce8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle cx="320" cy="16" r="3.5" fill="#7f5ce8" stroke="#fff" strokeWidth="2" />
              </svg>
              <div className="flex justify-between text-[7.5px] text-muted">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
            <p className="mt-3 text-center text-[9px] text-muted">
              Illustration, not your saved data
            </p>
          </article>
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const year = new Date().getFullYear()

  return (
    <div className="relative min-h-dvh overflow-x-hidden bg-canvas">
      <header className="sticky top-0 z-50 border-b border-line/60 bg-canvas/75 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-lg">
              <Wordmark markClassName="h-8 w-8" textClassName="text-[25px]" />
              <span className="sr-only"> home</span>
            </Link>
            <span className="hidden rounded-full border border-line bg-white/70 px-2.5 py-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-lilac-700 xl:inline-block">
              All modules · Live
            </span>
          </div>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Landing page sections">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-[12px] font-medium text-muted transition-colors hover:bg-white/70 hover:text-ink"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/app"
              className={buttonStyles('primary', 'sm', 'group')}
            >
              Open Dayora
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-grid opacity-60" />
            <div className="absolute -top-32 left-1/2 h-[560px] w-[860px] -translate-x-1/2 rounded-full bg-lilac-200/40 blur-[100px]" />
            <div className="absolute right-[-8%] top-48 h-80 w-80 rounded-full bg-blush-100/70 blur-3xl" />
            <div className="absolute bottom-0 left-[-6%] h-72 w-72 rounded-full bg-sky-100/60 blur-3xl" />
          </div>

          <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-8 lg:px-8 lg:pb-28 lg:pt-20">
            <div className="max-w-[600px]">
              <div className="inline-flex animate-rise items-center gap-2 rounded-full border border-line bg-white/80 px-3 py-1.5 text-[10.5px] font-medium text-lilac-800 shadow-sm backdrop-blur">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lilac-400 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-lilac-600" />
                </span>
                Tasks, habits, mood &amp; diary · one calm workspace
              </div>

              <h1 className="mt-6 animate-rise text-[clamp(2.5rem,5.4vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-ink anim-d1">
                Plan your days.
                <br />
                Build your habits.
                <br />
                <span className="font-display font-normal italic tracking-[-0.02em] text-gradient">
                  Understand your growth.
                </span>
              </h1>

              <p className="mt-6 max-w-[470px] animate-rise text-[14.5px] leading-[1.75] text-muted anim-d2 sm:text-[15px]">
                Dayora brings your tasks, calendar, diary, habits, goals, mood and analytics into
                one calm workspace — guided by an AI companion that drafts, while you decide.
              </p>

              <div className="mt-8 flex animate-rise flex-wrap items-center gap-3 anim-d3">
                <Link to="/app" className={buttonStyles('primary', 'lg', 'group')}>
                  Open the live app
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a href="#features" className={buttonStyles('outline', 'lg', 'group')}>
                  See everything inside
                  <ArrowDown className="h-4 w-4 text-muted transition-transform group-hover:translate-y-0.5" />
                </a>
              </div>

              <div className="mt-6 flex animate-rise flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px] text-muted anim-d4">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-mint-500" />
                  No sign-in needed to begin
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-lilac-500" />
                  Your records stay in this browser
                </span>
              </div>
            </div>

            <HeroPreview />
          </div>

          <div className="border-y border-line/60 bg-white/50">
            <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 sm:px-6 lg:grid-cols-4 lg:px-8">
              {[
                { icon: ListChecks, text: 'Ten modules, one calm workspace' },
                { icon: BarChart3, text: 'Charts from real saved records' },
                { icon: ShieldCheck, text: 'Private by design, per-user access' },
                { icon: Sparkles, text: 'AI drafts, you review and decide' },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2 text-[10.5px] text-muted">
                  <item.icon className="h-3.5 w-3.5 shrink-0 text-lilac-500" />
                  {item.text}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="The whole picture"
              title={
                <>
                  Everything your day needs,
                  <br />
                  <span className="italic text-gradient">nothing it doesn&apos;t.</span>
                </>
              }
              description="Planning, reflection and growth are connected. Dayora keeps them in one consistent, beautiful system instead of scattered apps."
            />

            <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((feature) => (
                <article
                  key={feature.title}
                  className="group relative overflow-hidden rounded-3xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(34,28,51,0.03)] transition-all duration-300 hover:-translate-y-1 hover:border-lilac-200 hover:shadow-lift"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={cn(
                        'grid h-10 w-10 place-items-center rounded-2xl transition-transform duration-300 group-hover:scale-105',
                        feature.tone,
                      )}
                    >
                      <feature.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </span>
                    <span className="pt-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                      {feature.category}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[13.5px] font-semibold tracking-[-0.01em] text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>

            <p className="mt-6 text-center text-[10px] text-muted">
              Every module in this build is real and usable: planner, calendar, diary, habits,
              goals, mood, analytics and the local companion. Your records are saved in this
              browser.
            </p>
          </div>
        </section>

        <InsideShowcase />

        <section id="ai" className="scroll-mt-24 px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-ink px-6 py-12 shadow-glow sm:px-10 lg:px-14 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full bg-lilac-600/30 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-[#4fbf9a]/15 blur-3xl"
            />
            <div className="relative grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-200">
                  <Sparkles className="h-3 w-3" />
                  Companion · on-device &amp; honest
                </p>
                <h2 className="mt-5 font-display text-[34px] leading-[1.06] tracking-[-0.015em] text-white sm:text-[44px]">
                  A thoughtful co-pilot,
                  <br />
                  <span className="italic text-lilac-200">not another boss.</span>
                </h2>
                <p className="mt-4 max-w-md text-[12.5px] leading-relaxed text-white/60 sm:text-[13px]">
                  Ask Dayora to shape your day, break a big goal into steps or summarise the week.
                  In this build the companion uses transparent local rules and the records you have
                  already saved. Nothing is sent to a third party.
                </p>

                <div className="mt-7 space-y-3">
                  {[
                    { icon: Wand2, text: 'Draft a gentle focus plan from the tasks and habits already saved' },
                    { icon: Target, text: 'Nudge an unfinished goal with one small, checkable next step' },
                    { icon: ListChecks, text: 'Summarise what is done, pending and worth protecting' },
                  ].map((item) => (
                    <div key={item.text} className="flex items-start gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-lilac-200">
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <p className="pt-1 text-[11.5px] leading-relaxed text-white/70">{item.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex items-start gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[10px] leading-relaxed text-white/50">
                  <Server className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-500" />
                  This local companion needs no API key. A hosted model could be added later
                  through a secure server-side function, keeping the key out of the browser.
                </div>
              </div>

              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-[32px] bg-gradient-to-br from-lilac-500/20 to-transparent blur-2xl"
                />
                <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <BrandMark className="h-7 w-7" />
                    <p className="text-[11px] font-medium text-white/90">Dayora companion</p>
                    <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[8.5px] font-medium text-white/50">
                      Example
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-sm bg-white/10 px-3 py-2 text-[10.5px] leading-relaxed text-white/80">
                      Review my week
                    </div>

                    <div className="w-fit max-w-[94%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-3 text-ink shadow-2xl">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-lilac-700">
                        Local reflection · from saved records
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {[
                          { label: 'Tasks', detail: '4 of 7 complete today' },
                          { label: 'Habits', detail: '3 of 5 check-ins this week' },
                          { label: 'Mood', detail: '3.8 / 5 average, last 14 days' },
                          { label: 'Goals', detail: 'One goal at 40% — next step suggested' },
                        ].map((row) => (
                          <li key={row.label} className="flex items-start gap-2.5">
                            <span className="mt-0.5 grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full border border-lilac-300 bg-lilac-50 text-lilac-700">
                              <Check className="h-2 w-2" strokeWidth={3.5} />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[10.5px] font-medium leading-tight">
                                {row.label} — {row.detail}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-full bg-lilac-600 px-2.5 py-1 text-[8.5px] font-medium text-white">
                          Rules on this device
                        </span>
                        <span className="rounded-full border border-line px-2.5 py-1 text-[8.5px] text-muted">
                          No external API
                        </span>
                      </div>
                    </div>
                    <p className="text-center text-[8px] text-white/30">
                      Example · the live companion reads your saved records on this device
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="privacy" className="scroll-mt-24 border-y border-line/60 bg-white/50 px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionIntro
              eyebrow="Private by design"
              title={
                <>
                  Your inner life
                  <br />
                  <span className="italic text-gradient">belongs to you.</span>
                </>
              }
              description="Dayora treats privacy as a foundation, not an afterthought. These are the rules the architecture follows, even when you later connect an account."
            />

            <div className="mt-12 grid gap-3 md:grid-cols-3">
              {[
                {
                  icon: ShieldCheck,
                  tone: 'bg-lilac-100 text-lilac-700',
                  title: 'Row-level security',
                  text: 'Every Supabase table is designed with per-user access rules, so an account can only ever read and change its own records.',
                },
                {
                  icon: KeyRound,
                  tone: 'bg-mint-100 text-mint-700',
                  title: 'Keys stay server-side',
                  text: 'Any future AI integration should run through a secure backend function. API keys belong in server secrets, never inside frontend code.',
                },
                {
                  icon: Lock,
                  tone: 'bg-blush-100 text-blush-700',
                  title: 'No secrets in GitHub',
                  text: 'Environment files are ignored from day one. Only safe placeholders are committed so the repository stays honest and clean.',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-3xl border border-line bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                >
                  <span className={cn('grid h-10 w-10 place-items-center rounded-2xl', card.tone)}>
                    <card.icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-4 text-[13.5px] font-semibold text-ink">{card.title}</h3>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{card.text}</p>
                </div>
              ))}
            </div>

            <p className="mx-auto mt-7 max-w-2xl text-center text-[10px] leading-relaxed text-muted">
              Sign-in and optional diary cloud sync use Supabase when you configure them. Until
              then, everything is stored only in this browser — no account, no server upload.
            </p>
          </div>
        </section>

        <section className="px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] border border-lilac-200/70 bg-gradient-to-br from-lilac-100 via-white to-blush-100/80 px-6 py-14 text-center shadow-soft sm:px-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-16 -top-24 h-64 w-64 rounded-full border border-white/60 bg-white/30 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full border border-white/60 bg-white/40 blur-2xl"
            />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-lilac-800 backdrop-blur">
                <Sparkles className="h-3 w-3" />
                Begin gently
              </p>
              <h2 className="mx-auto mt-5 max-w-2xl font-display text-[36px] leading-[1.06] tracking-[-0.015em] text-ink sm:text-[52px]">
                Your days deserve a
                <br />
                <span className="italic text-gradient">gentler system.</span>
              </h2>
              <p className="mx-auto mt-4 max-w-md text-[12.5px] leading-relaxed text-muted">
                Step into the live workspace. Add a task, check in a habit or change your
                mood — and watch every number update from the record you just saved.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link to="/app" className={buttonStyles('primary', 'lg', 'group')}>
                  Open Dayora
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a href="#features" className={buttonStyles('outline', 'lg')}>
                  Explore the features
                </a>
              </div>
              <p className="mt-5 text-[9.5px] text-muted">
                No sign-in · saved in this browser · built with React, TypeScript, Tailwind CSS,
                Recharts and Supabase-ready auth
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line/70 bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Wordmark markClassName="h-9 w-9" />
              <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-muted">
                Plan your days. Build your habits. Understand your growth.
              </p>
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[9px] font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
                All modules live · saved locally
              </p>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                Explore
              </p>
              <ul className="mt-3 space-y-2 text-[11.5px] text-muted">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="transition-colors hover:text-ink">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <Link to="/app" className="transition-colors hover:text-ink">
                    Open the app
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                What&apos;s inside
              </p>
              <ul className="mt-3 space-y-2 text-[11.5px] text-muted">
                <li>Dashboard &amp; daily planner</li>
                <li>Monthly calendar &amp; diary</li>
                <li>Habits, goals &amp; mood</li>
                <li>Analytics &amp; local companion</li>
                <li>Settings, themes &amp; install</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-line/60 pt-6 text-[9.5px] text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} Dayora. A calm place for full days.</p>
            <p className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3" />
              No API keys in the browser · environment files git-ignored
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
