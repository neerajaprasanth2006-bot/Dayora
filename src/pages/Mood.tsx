import { useMemo, useState, type FormEvent } from 'react'
import {
  CalendarDays,
  HeartPulse,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { MoodDot } from '../components/app/diary/MoodDot'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { MOOD_OPTIONS, moodMeta } from '../lib/constants'
import { formatFullDate, formatShortDate, lastNDays, todayISO } from '../lib/date'
import { moodAverage, moodSeries } from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import type { MoodScore } from '../lib/types'
import { cn } from '../lib/utils'

export default function MoodPage() {
  const { data, saveMood, deleteMood } = usePreview()
  const today = todayISO()
  const todayMood = data.moods.find((mood) => mood.date === today)
  const [date, setDate] = useState(today)
  const [score, setScore] = useState<MoodScore>(todayMood?.score ?? 3)
  const [note, setNote] = useState(todayMood?.note ?? '')
  const [editingId, setEditingId] = useState<string | null>(todayMood?.id ?? null)
  const [toast, setToast] = useState<string | null>(null)

  const history = useMemo(
    () => [...data.moods].sort((a, b) => b.date.localeCompare(a.date)),
    [data.moods],
  )
  const series = moodSeries(data.moods, today, 14)
  const average = moodAverage(data.moods, today, 14)
  const distribution = MOOD_OPTIONS.map((mood) => ({
    ...mood,
    count: data.moods.filter((entry) => entry.score === mood.score).length,
  }))
  const maxCount = Math.max(1, ...distribution.map((entry) => entry.count))

  const chooseDate = (nextDate: string) => {
    setDate(nextDate)
    const existing = data.moods.find((mood) => mood.date === nextDate)
    setEditingId(existing?.id ?? null)
    setScore(existing?.score ?? 3)
    setNote(existing?.note ?? '')
  }

  const startEdit = (id: string) => {
    const entry = data.moods.find((mood) => mood.id === id)
    if (!entry) return
    setEditingId(entry.id)
    setDate(entry.date)
    setScore(entry.score)
    setNote(entry.note ?? '')
    document.getElementById('mood-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    saveMood({ id: editingId ?? undefined, date, score, note })
    setToast('Mood saved')
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Reflect"
        badge="Saved on this device"
        title={
          <>
            Notice how you <span className="italic text-gradient">actually feel</span>.
          </>
        }
        description="One check-in a day is enough. Add a short note if you want context, and watch the pattern build from your real entries."
        actions={
          <Button onClick={() => document.getElementById('mood-form')?.scrollIntoView({ behavior: 'smooth' })}>
            <Plus className="h-4 w-4" />
            Check in
          </Button>
        }
      />

      <section className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Today', value: todayMood ? moodMeta(todayMood.score)?.label ?? 'Saved' : 'Not set', hint: todayMood ? `${todayMood.score} / 5` : 'Add a check-in' },
          { label: 'Entries', value: String(data.moods.length), hint: 'All saved moods' },
          { label: '14-day average', value: average ? average.toFixed(1) : '—', hint: 'Out of 5' },
          { label: 'This week', value: String(data.moods.filter((entry) => entry.date >= lastNDays(7, today)[0]).length), hint: 'Check-ins' },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">{stat.label}</p>
            <p className="mt-1.5 truncate text-[24px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-ink">{stat.value}</p>
            <p className="mt-1.5 text-[10px] text-muted">{stat.hint}</p>
          </Card>
        ))}
      </section>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_350px]">
        <div className="space-y-5">
          <Card className="p-5">
            <CardHeading title="Last 14 days" description="Bars are drawn from your saved mood entries." action={<span className="rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-medium text-blush-700">{average ? average.toFixed(1) : '0.0'} avg</span>} />
            <div className="mt-4 flex h-36 items-end gap-1.5">
              {series.map((point) => {
                const meta = moodMeta(point.score)
                return (
                  <div key={point.date} className="flex h-full flex-1 items-end" title={`${formatShortDate(point.date)} · ${meta?.label ?? 'No entry'}`}>
                    <div
                      className={cn('w-full rounded-full transition-all duration-300', !meta && 'bg-line')}
                      style={meta ? { height: `${(point.score! / 5) * 100}%`, backgroundColor: meta.hex, opacity: point.date === today ? 1 : 0.55 } : { height: '5px' }}
                    />
                  </div>
                )
              })}
            </div>
            <div className="mt-2 flex justify-between text-[9px] text-muted">
              <span>{formatShortDate(series[0].date)}</span>
              <span>Today</span>
            </div>

            <div className="mt-5 space-y-2 border-t border-line/70 pt-4">
              <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">All-time mix</p>
              {distribution.map((mood) => (
                <div key={mood.score} className="flex items-center gap-2 text-[10px]">
                  <span className="w-14 text-muted">{mood.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-lilac-50">
                    <div className="h-full rounded-full" style={{ width: `${(mood.count / maxCount) * 100}%`, backgroundColor: mood.hex }} />
                  </div>
                  <span className="w-5 text-right tabular-nums text-muted">{mood.count}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeading title="Mood history" description={history.length === 0 ? 'No mood entries yet.' : 'Newest first. Edit or delete any entry.'} />
            <div className="mt-3 space-y-2">
              {history.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-lilac-50/30 px-4 py-10 text-center">
                  <HeartPulse className="mx-auto h-5 w-5 text-lilac-400" />
                  <p className="mt-2 text-[12px] font-medium text-ink">Your mood history will appear here</p>
                  <p className="mt-1 text-[10.5px] text-muted">Use the check-in form to save how today feels.</p>
                </div>
              ) : (
                history.map((entry) => {
                  const meta = moodMeta(entry.score)!
                  return (
                    <div key={entry.id} className="group flex items-start gap-3 rounded-2xl border border-line/80 bg-white p-3">
                      <MoodDot score={entry.score} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[12px] font-medium text-ink">{meta.label}</p>
                          <span className="text-[9.5px] text-muted">{formatFullDate(entry.date)}</span>
                        </div>
                        {entry.note ? <p className="mt-1 text-[10.5px] leading-relaxed text-muted">{entry.note}</p> : null}
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(entry.id)}
                          aria-label={`Edit mood for ${formatFullDate(entry.date)}`}
                          className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-lilac-50 hover:text-lilac-700"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteMood(entry.id)
                            if (editingId === entry.id) {
                              setEditingId(null)
                              setNote('')
                            }
                            setToast('Mood entry deleted')
                          }}
                          aria-label={`Delete mood for ${formatFullDate(entry.date)}`}
                          className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-blush-100 hover:text-blush-700"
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
        </div>

        <Card id="mood-form" className="h-fit scroll-mt-24 p-5">
          <CardHeading
            title={editingId ? 'Update check-in' : 'Daily check-in'}
            description="There is no wrong answer. Choose what feels closest."
          />
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <label className="block">
              <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                <CalendarDays className="h-3 w-3" /> Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(event) => chooseDate(event.target.value)}
                required
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none focus:border-lilac-400"
              />
            </label>

            <div>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Mood</span>
              <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                {MOOD_OPTIONS.map((mood) => {
                  const active = score === mood.score
                  return (
                    <button
                      key={mood.score}
                      type="button"
                      onClick={() => setScore(mood.score)}
                      aria-pressed={active}
                      aria-label={mood.label}
                      className={cn(
                        'flex flex-col items-center gap-1 rounded-xl border px-0.5 py-2 transition-all',
                        active ? 'shadow-sm' : 'border-line/80 bg-white hover:border-lilac-200',
                      )}
                      style={active ? { backgroundColor: mood.soft, borderColor: mood.hex } : undefined}
                    >
                      <span className="grid h-6 w-6 place-items-center rounded-full" style={{ backgroundColor: active ? mood.hex : mood.soft }}>
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: active ? '#fff' : mood.hex }} />
                      </span>
                      <span className={cn('text-[8.5px] font-medium', active ? 'text-ink' : 'text-muted')}>{mood.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Note (optional)</span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={280}
                rows={3}
                placeholder="What shaped today?"
                className="mt-1.5 w-full resize-none rounded-xl border border-line bg-white px-3 py-2 text-[12px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>

            <Button type="submit" className="w-full">
              <HeartPulse className="h-4 w-4" />
              {editingId ? 'Save check-in' : 'Save mood'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
