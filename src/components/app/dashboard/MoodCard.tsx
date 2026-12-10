import { HeartPulse } from 'lucide-react'
import { MOOD_OPTIONS, moodMeta } from '../../../lib/constants'
import { formatShortDate, todayISO } from '../../../lib/date'
import { moodAverage, moodSeries } from '../../../lib/metrics'
import { usePreview } from '../../../lib/preview-store'
import type { MoodScore } from '../../../lib/types'
import { cn } from '../../../lib/utils'
import { Card, CardHeading } from '../../ui/Card'

export function MoodCard({ onNotify }: { onNotify: (message: string) => void }) {
  const { data, setTodayMood } = usePreview()
  const today = todayISO()
  const todayMood = data.moods.find((mood) => mood.date === today)
  const todayMeta = moodMeta(todayMood?.score)
  const series = moodSeries(data.moods, today, 14)
  const average = moodAverage(data.moods, today, 14)

  const chooseMood = (score: MoodScore) => {
    setTodayMood(score)
    onNotify(`Mood saved — ${moodMeta(score)?.label ?? ''}`)
  }

  return (
    <Card className="p-5">
      <CardHeading
        title="Mood check-in"
        description="How does today feel, honestly?"
        action={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-medium text-blush-700">
            <HeartPulse className="h-3 w-3" />
            {todayMeta ? `${todayMeta.score} / 5` : 'Not set'}
          </span>
        }
      />

      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {MOOD_OPTIONS.map((mood) => {
          const active = todayMood?.score === mood.score
          return (
            <button
              key={mood.score}
              type="button"
              onClick={() => chooseMood(mood.score)}
              aria-pressed={active}
              aria-label={`Set today's mood to ${mood.label}`}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-2xl border px-0.5 py-2.5 transition-all duration-200',
                active
                  ? 'shadow-[0_8px_18px_-14px_rgba(34,28,51,0.6)]'
                  : 'border-line/80 bg-white hover:-translate-y-0.5 hover:border-lilac-200',
              )}
              style={active ? { backgroundColor: mood.soft, borderColor: mood.hex } : undefined}
            >
              <span
                className="grid h-7 w-7 place-items-center rounded-full transition-transform"
                style={{ backgroundColor: active ? mood.hex : mood.soft }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: active ? '#ffffff' : mood.hex }}
                />
              </span>
              <span
                className={cn(
                  'text-[9px] font-medium leading-none',
                  active ? 'text-ink' : 'text-muted',
                )}
              >
                {mood.label}
              </span>
            </button>
          )
        })}
      </div>

      {todayMood?.note ? (
        <div className="mt-3 rounded-xl border border-line/70 bg-lilac-50/50 px-3 py-2">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted">
            Today&apos;s note
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-ink/80">“{todayMood.note}”</p>
        </div>
      ) : null}

      <div className="mt-4">
        <div className="flex items-end justify-between">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
            Last 14 days
          </p>
          <p className="text-[10px] text-muted">
            average <span className="font-semibold text-ink">{average.toFixed(1)}</span> / 5
          </p>
        </div>
        <div className="mt-2 flex h-14 items-end gap-1">
          {series.map((point) => {
            const meta = moodMeta(point.score)
            const isToday = point.date === today
            return (
              <div
                key={point.date}
                className="flex h-full flex-1 items-end"
                title={`${formatShortDate(point.date)} · ${meta?.label ?? 'No entry'}`}
              >
                <div
                  className={cn('w-full rounded-full transition-all duration-300', !meta && 'bg-line')}
                  style={
                    meta
                      ? {
                          height: `${(point.score! / 5) * 100}%`,
                          backgroundColor: meta.hex,
                          opacity: isToday ? 1 : 0.5,
                        }
                      : { height: '5px' }
                  }
                />
              </div>
            )
          })}
        </div>
        <div className="mt-1 flex justify-between text-[9px] text-muted">
          <span>{formatShortDate(series[0].date)}</span>
          <span>Today</span>
        </div>
      </div>
    </Card>
  )
}
