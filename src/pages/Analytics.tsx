import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, BookOpen, Flame, HeartPulse, Target } from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { Card, CardHeading } from '../components/ui/Card'
import { Segmented } from '../components/ui/Segmented'
import { HABIT_TONE_HEX, MOOD_OPTIONS, moodMeta } from '../lib/constants'
import { formatShortDate, fromISODate, lastNDays, todayISO, weekdayShort } from '../lib/date'
import {
  diaryStats,
  habitConsistency,
  habitStreak,
  moodAverage,
  moodSeries,
  taskStats,
  weeklyHabitStats,
} from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import { cn } from '../lib/utils'

type Range = '7' | '14' | '30'

function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-lilac-50/30 px-4 text-center">
      <BarChart3 className="h-5 w-5 text-lilac-400" />
      <p className="mt-2 text-[11.5px] font-medium text-ink">{message}</p>
      <p className="mt-1 text-[10px] text-muted">Save some records and this chart will fill in.</p>
    </div>
  )
}

export default function AnalyticsPage() {
  const { data } = usePreview()
  const today = todayISO()
  const [range, setRange] = useState<Range>('14')

  const taskPoints = useMemo(() => {
    const days = lastNDays(Number(range), today)
    return days.map((date) => {
      const stats = taskStats(data.tasks, date)
      return {
        date,
        axis: Number(range) <= 7 ? weekdayShort(date) : String(fromISODate(date).getDate()),
        full: formatShortDate(date),
        completed: stats.done,
        planned: stats.total,
      }
    })
  }, [data.tasks, range, today])

  const moodPoints = useMemo(() => {
    return moodSeries(data.moods, today, Number(range)).map((point) => ({
      ...point,
      axis: Number(range) <= 7 ? weekdayShort(point.date) : String(fromISODate(point.date).getDate()),
      full: formatShortDate(point.date),
      score: point.score ?? null,
    }))
  }, [data.moods, range, today])

  const habitPoints = useMemo(
    () =>
      data.habits.map((habit) => ({
        name: habit.name.length > 14 ? `${habit.name.slice(0, 13)}…` : habit.name,
        fullName: habit.name,
        consistency: habitConsistency([habit], data.habitLogs, today, Number(range)).rate,
        streak: habitStreak(data.habitLogs, habit.id, today),
        color: HABIT_TONE_HEX[habit.tone],
      })),
    [data.habits, data.habitLogs, range, today],
  )

  const taskTotals = taskPoints.reduce(
    (sum, point) => ({ planned: sum.planned + point.planned, completed: sum.completed + point.completed }),
    { planned: 0, completed: 0 },
  )
  const completionRate = taskTotals.planned === 0 ? 0 : Math.round((taskTotals.completed / taskTotals.planned) * 100)
  const habitWeek = weeklyHabitStats(data.habits, data.habitLogs, today, Number(range))
  const moods = moodAverage(data.moods, today, Number(range))
  const diary = diaryStats(data.diaryEntries, today)
  const goalsDone = data.goals.filter((goal) => goal.completed).length
  const goalRate = data.goals.length === 0 ? 0 : Math.round((goalsDone / data.goals.length) * 100)
  const hasTasks = data.tasks.length > 0
  const hasMoods = data.moods.length > 0
  const hasHabits = data.habits.length > 0

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <PageIntro
        eyebrow="Grow"
        badge="Only saved data"
        title={
          <>
            See your growth in <span className="italic text-gradient">perspective</span>.
          </>
        }
        description="Every number and chart here is calculated from tasks, habits, moods, goals and diary pages you actually saved. Nothing is invented."
        actions={
          <Segmented
            label="Analytics date range"
            value={range}
            onChange={setRange}
            options={[
              { value: '7', label: '7 days' },
              { value: '14', label: '14 days' },
              { value: '30', label: '30 days' },
            ]}
          />
        }
      />

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Task completion', value: `${completionRate}%`, hint: `${taskTotals.completed}/${taskTotals.planned} in ${range} days`, icon: BarChart3, tone: 'bg-lilac-100 text-lilac-700' },
          { label: 'Habit check-ins', value: `${habitWeek.rate}%`, hint: `${habitWeek.done}/${habitWeek.total}`, icon: Flame, tone: 'bg-peach-100 text-peach-700' },
          { label: 'Mood average', value: moods ? moods.toFixed(1) : '—', hint: hasMoods ? `Across ${range} days` : 'No moods saved', icon: HeartPulse, tone: 'bg-blush-100 text-blush-700' },
          { label: 'Diary entries', value: String(diary.total), hint: `${diary.thisMonth} this month`, icon: BookOpen, tone: 'bg-mint-100 text-mint-700' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
              <span className={cn('grid h-6 w-6 place-items-center rounded-lg', stat.tone)}>
                <stat.icon className="h-3 w-3" />
              </span>
            </div>
            <p className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">{stat.value}</p>
            <p className="mt-1.5 text-[10px] text-muted">{stat.hint}</p>
          </Card>
        ))}
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <CardHeading
            title="Task completion"
            description="Completed tasks compared with everything planned."
            action={<span className="rounded-full bg-lilac-50 px-2.5 py-1 text-[10px] font-medium text-lilac-800">{completionRate}%</span>}
          />
          <div className="mt-4 h-[220px]">
            {hasTasks ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={taskPoints} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke="#efeaf8" strokeDasharray="3 6" vertical={false} />
                  <XAxis dataKey="axis" tickLine={false} axisLine={false} tick={{ fill: '#8a829e', fontSize: 10 }} dy={6} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#a49bb8', fontSize: 10 }} width={32} />
                  <Tooltip
                    cursor={{ fill: '#f6f1ff' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const point = payload[0]?.payload as (typeof taskPoints)[number]
                      return (
                        <div className="rounded-xl border border-line bg-white/95 px-3 py-2 shadow-lift">
                          <p className="text-[10px] font-semibold text-ink">{point.full}</p>
                          <p className="mt-1 text-[10px] text-muted">{point.completed} completed · {point.planned} planned</p>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="planned" fill="#e7ddfb" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="completed" fill="#7f5ce8" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty message="No tasks saved yet" />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeading
            title="Mood trend"
            description="A line through your saved check-ins."
            action={<span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-medium text-blush-700">{moods ? `${moods.toFixed(1)}/5` : 'No data'}</span>}
          />
          <div className="mt-4 h-[220px]">
            {hasMoods ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodPoints} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                  <CartesianGrid stroke="#efeaf8" strokeDasharray="3 6" vertical={false} />
                  <XAxis dataKey="axis" tickLine={false} axisLine={false} tick={{ fill: '#8a829e', fontSize: 10 }} dy={6} />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tickLine={false} axisLine={false} tick={{ fill: '#a49bb8', fontSize: 10 }} width={32} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const point = payload[0]?.payload as (typeof moodPoints)[number]
                      const meta = moodMeta(point.score ?? undefined)
                      return (
                        <div className="rounded-xl border border-line bg-white/95 px-3 py-2 shadow-lift">
                          <p className="text-[10px] font-semibold text-ink">{point.full}</p>
                          <p className="mt-1 text-[10px] text-muted">{meta ? `${meta.label} (${point.score}/5)` : 'No entry'}</p>
                        </div>
                      )
                    }}
                  />
                  <Line type="monotone" dataKey="score" stroke="#e58aae" strokeWidth={2.4} dot={{ r: 3, fill: '#e58aae', strokeWidth: 0 }} activeDot={{ r: 4 }} connectNulls={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty message="No moods saved yet" />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeading title="Habit consistency" description={`Check-ins over the last ${range} days, per habit.`} />
          <div className="mt-4 h-[220px]">
            {hasHabits ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habitPoints} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#efeaf8" strokeDasharray="3 6" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fill: '#a49bb8', fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={92} tickLine={false} axisLine={false} tick={{ fill: '#665e78', fontSize: 9.5 }} />
                  <Tooltip
                    cursor={{ fill: '#f6f1ff' }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const point = payload[0]?.payload as (typeof habitPoints)[number]
                      return (
                        <div className="rounded-xl border border-line bg-white/95 px-3 py-2 shadow-lift">
                          <p className="text-[10px] font-semibold text-ink">{point.fullName}</p>
                          <p className="mt-1 text-[10px] text-muted">{point.consistency}% consistency · {point.streak}-day streak</p>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="consistency" radius={[0, 6, 6, 0]}>
                    {habitPoints.map((point) => (
                      <Cell key={point.fullName} fill={point.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ChartEmpty message="No habits saved yet" />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <CardHeading
            title="Goals & diary"
            description="Completion from your saved goals and pages."
            action={<span className="rounded-full bg-mint-100 px-2.5 py-1 text-[10px] font-medium text-mint-700">{goalRate}% goals</span>}
          />
          <div className="mt-4 space-y-3">
            {data.goals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-lilac-50/30 px-4 py-8 text-center">
                <Target className="mx-auto h-5 w-5 text-lilac-400" />
                <p className="mt-2 text-[11.5px] font-medium text-ink">No goals saved yet</p>
              </div>
            ) : (
              data.goals.slice(0, 5).map((goal) => {
                const percent = Math.round((goal.progress / goal.target) * 100)
                return (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between gap-2 text-[10.5px]">
                      <span className="truncate font-medium text-ink">{goal.title}</span>
                      <span className="shrink-0 tabular-nums text-muted">{percent}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-lilac-100">
                      <div className={cn('h-full rounded-full', goal.completed ? 'bg-mint-500' : 'bg-gradient-to-r from-lilac-300 to-lilac-600')} style={{ width: `${Math.min(100, percent)}%` }} />
                    </div>
                  </div>
                )
              })
            )}

            <div className="grid grid-cols-3 gap-2 border-t border-line/70 pt-3 text-center">
              <div className="rounded-xl bg-lilac-50/60 px-2 py-2">
                <p className="text-[17px] font-semibold tabular-nums text-ink">{diary.total}</p>
                <p className="mt-0.5 text-[8.5px] uppercase tracking-wide text-muted">Diary</p>
              </div>
              <div className="rounded-xl bg-lilac-50/60 px-2 py-2">
                <p className="text-[17px] font-semibold tabular-nums text-ink">{diary.streak}</p>
                <p className="mt-0.5 text-[8.5px] uppercase tracking-wide text-muted">Streak</p>
              </div>
              <div className="rounded-xl bg-lilac-50/60 px-2 py-2">
                <p className="text-[17px] font-semibold tabular-nums text-ink">{goalsDone}</p>
                <p className="mt-0.5 text-[8.5px] uppercase tracking-wide text-muted">Goals done</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-line/70 pt-3">
              {MOOD_OPTIONS.map((mood) => {
                const count = data.moods.filter((entry) => entry.score === mood.score).length
                return (
                  <span key={mood.score} className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[9px] text-muted ring-1 ring-line">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: mood.hex }} />
                    {mood.label} {count}
                  </span>
                )
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
