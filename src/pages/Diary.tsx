import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  BookOpen,
  Cloud,
  Flame,
  Info,
  PenLine,
  Plus,
  Search,
  Sparkles,
  X,
  type LucideIcon,
} from 'lucide-react'
import { MoodDot } from '../components/app/diary/MoodDot'
import { DiaryCalendar } from '../components/app/diary/DiaryCalendar'
import { DiaryEditor } from '../components/app/diary/DiaryEditor'
import { Card } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { Button } from '../components/ui/Button'
import { formatMonthYear, formatShortDate, relativeDay, todayISO } from '../lib/date'
import { MOOD_OPTIONS } from '../lib/constants'
import { diaryStats, sortedDiaryEntries } from '../lib/metrics'
import { useDiary } from '../lib/diary-store'
import type { DiaryEntry, MoodScore } from '../lib/types'
import { cn } from '../lib/utils'

type EditorState = { entry: DiaryEntry | null; date: string }

function snippet(body: string, max = 130): string {
  const clean = body.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean
}

export default function DiaryPage() {
  const { entries: diaryEntries, source, loading, error, clearError } = useDiary()
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [monthISO, setMonthISO] = useState(() => todayISO())
  const [moodFilter, setMoodFilter] = useState<MoodScore | 'all'>('all')
  const [tagFilter, setTagFilter] = useState<string>('all')
  const [toast, setToast] = useState<string | null>(null)

  const today = todayISO()
  const entries = useMemo(() => sortedDiaryEntries(diaryEntries), [diaryEntries])
  const stats = useMemo(() => diaryStats(entries, today), [entries, today])
  const allTags = useMemo(() => {
    const tags = new Set<string>()
    for (const entry of entries) for (const tag of entry.tags) tags.add(tag)
    return Array.from(tags).sort((a, b) => a.localeCompare(b))
  }, [entries])

  const query = search.trim().toLowerCase()
  const visibleEntries = useMemo(() => {
    return entries.filter((entry) => {
      if (selectedDate && entry.date !== selectedDate) return false
      if (moodFilter !== 'all' && entry.mood !== moodFilter) return false
      if (tagFilter !== 'all' && !entry.tags.includes(tagFilter)) return false
      if (!query) return true
      return (
        entry.title.toLowerCase().includes(query) ||
        entry.body.toLowerCase().includes(query) ||
        entry.tags.some((tag) => tag.toLowerCase().includes(query))
      )
    })
  }, [entries, selectedDate, moodFilter, tagFilter, query])

  const hasFilters = Boolean(selectedDate) || moodFilter !== 'all' || tagFilter !== 'all' || Boolean(query)

  const groups = useMemo(() => {
    const map = new Map<string, DiaryEntry[]>()
    for (const entry of visibleEntries) {
      const list = map.get(entry.date) ?? []
      list.push(entry)
      map.set(entry.date, list)
    }
    return Array.from(map.entries())
  }, [visibleEntries])

  const todayEntry = entries.find((entry) => entry.date === today)

  const openEditor = (entry: DiaryEntry | null, date = today) => {
    setEditor({ entry, date })
  }

  const closeEditor = () => setEditor(null)

  if (editor) {
    return (
      <>
        <Toast message={toast ?? error} onDone={() => { setToast(null); clearError() }} />
        <DiaryEditor
          key={editor.entry?.id ?? `new-${editor.date}`}
          entry={editor.entry}
          initialDate={editor.date}
          onBack={closeEditor}
          onSaved={(message) => {
            setToast(message)
            closeEditor()
          }}
          onDeleted={(message) => {
            setToast(message)
            closeEditor()
          }}
        />
      </>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <Toast message={toast ?? error} onDone={() => { setToast(null); clearError() }} />

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-lilac-800">
            <span className="h-1.5 w-1.5 rounded-full bg-lilac-500" />
            Reflect
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8.5px] font-medium normal-case tracking-normal',
                source === 'cloud'
                  ? 'border-mint-200 bg-mint-50 text-mint-700'
                  : 'border-line bg-white text-muted',
              )}
            >
              {source === 'cloud' ? <Cloud className="h-2.5 w-2.5" /> : null}
              {source === 'cloud' ? 'Private account · synced' : 'Saved on this device'}
            </span>
          </div>
          <h1 className="mt-2 font-display text-[36px] leading-[1.03] tracking-[-0.02em] text-ink sm:text-[44px]">
            Your <span className="italic text-gradient">digital diary</span>.
          </h1>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">
            A quiet place for the honest version of your day. Write, search and revisit any
            page you have kept.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {todayEntry ? (
            <Button variant="outline" onClick={() => openEditor(todayEntry)}>
              <PenLine className="h-4 w-4 text-lilac-600" />
              Open today's page
            </Button>
          ) : null}
          <Button onClick={() => openEditor(null)}>
            <Plus className="h-4 w-4" />
            New entry
          </Button>
        </div>
      </header>

      <section aria-label="Diary summary" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <SummaryTile
          icon={BookOpen}
          label="Pages kept"
          value={String(stats.total)}
          hint={stats.total === 1 ? '1 entry in your diary' : 'entries in your diary'}
          tone="bg-lilac-100 text-lilac-700"
        />
        <SummaryTile
          icon={CalendarDays}
          label="This month"
          value={String(stats.thisMonth)}
          hint={formatMonthYear(today)}
          tone="bg-sky-100 text-sky-700"
        />
        <SummaryTile
          icon={Flame}
          label="Writing streak"
          value={`${stats.streak} ${stats.streak === 1 ? 'day' : 'days'}`}
          hint={stats.streak > 0 ? 'Keep the page warm' : 'Write today to begin'}
          tone="bg-peach-100 text-peach-700"
          className="col-span-2 sm:col-span-1"
        />
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <Card className="p-4">
            <DiaryCalendar
              entries={entries}
              monthISO={monthISO}
              selectedDate={selectedDate}
              onMonthChange={setMonthISO}
              onSelectDate={setSelectedDate}
            />
          </Card>

          <div className="rounded-2xl border border-line/70 bg-white/60 p-3.5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lilac-500" />
              <p className="text-[10.5px] leading-relaxed text-muted">
                {stats.months > 0
                  ? `You have written across ${stats.months} ${stats.months === 1 ? 'month' : 'months'}. `
                  : 'Start with a single sentence. '}
                Even a few lines are enough to mark the day.
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search titles, words or tags…"
                aria-label="Search diary entries"
                className="h-10 w-full rounded-full border border-line bg-white pl-9 pr-9 text-[12.5px] text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-lilac-50 hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>

            <p className="text-[11px] text-muted">
              {selectedDate ? formatShortDate(selectedDate) : 'All dates'} ·{' '}
              {visibleEntries.length} {visibleEntries.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-lilac-50/60 p-1">
              <button
                type="button"
                onClick={() => setMoodFilter('all')}
                aria-pressed={moodFilter === 'all'}
                className={cn(
                  'rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors',
                  moodFilter === 'all' ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink',
                )}
              >
                All moods
              </button>
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.score}
                  type="button"
                  onClick={() => setMoodFilter(mood.score)}
                  aria-pressed={moodFilter === mood.score}
                  aria-label={`Filter by ${mood.label}`}
                  title={mood.label}
                  className={cn(
                    'grid h-6 w-6 place-items-center rounded-full transition-all',
                    moodFilter === mood.score ? 'ring-2 ring-ink/20 ring-offset-1' : 'opacity-60 hover:opacity-100',
                  )}
                  style={{ backgroundColor: mood.soft }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: mood.hex }} />
                </button>
              ))}
            </div>

            <label className="relative">
              <span className="sr-only">Filter by tag</span>
              <select
                value={tagFilter}
                onChange={(event) => setTagFilter(event.target.value)}
                className="h-8 rounded-full border border-line bg-white pl-3 pr-7 text-[10.5px] font-medium text-ink outline-none focus:border-lilac-300"
              >
                <option value="all">All tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>#{tag}</option>
                ))}
              </select>
            </label>

            {hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setSelectedDate(null)
                  setMoodFilter('all')
                  setTagFilter('all')
                }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium text-lilac-800 hover:bg-lilac-50"
              >
                <X className="h-3 w-3" />
                Clear filters
              </button>
            ) : null}
          </div>

          {loading ? (
            <div className="mt-4 rounded-3xl border border-line bg-white/70 px-5 py-10 text-center text-[12px] text-muted">
              Loading your diary...
            </div>
          ) : groups.length === 0 ? (
            <EmptyState
              hasEntries={entries.length > 0}
              onWrite={() => openEditor(null, selectedDate ?? today)}
              onClear={() => {
                setSearch('')
                setSelectedDate(null)
                setMoodFilter('all')
                setTagFilter('all')
              }}
            />
          ) : (
            <div className="mt-4 space-y-6">
              {groups.map(([date, dayEntries]) => (
                <section key={date} aria-label={formatShortDate(date)}>
                  <div className="flex items-center gap-2.5">
                    <p className="text-[11px] font-semibold text-ink">
                      {relativeDay(date, today)}
                    </p>
                    <span className="text-[10px] text-muted">{formatShortDate(date)}</span>
                    <span className="h-px flex-1 bg-line" />
                    <span className="text-[9.5px] text-muted">
                      {dayEntries.length} {dayEntries.length === 1 ? 'page' : 'pages'}
                    </span>
                  </div>

                  <div className="mt-2 space-y-2">
                    {dayEntries.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => openEditor(entry)}
                        className="group block w-full rounded-2xl border border-line bg-white p-4 text-left shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-lilac-300 hover:shadow-lift"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h2 className="min-w-0 font-display text-[20px] leading-snug tracking-[-0.01em] text-ink">
                            {entry.title}
                          </h2>
                          <MoodDot score={entry.mood} />
                        </div>
                        {entry.body ? (
                          <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                            {snippet(entry.body)}
                          </p>
                        ) : null}
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {entry.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-lilac-50 px-2 py-0.5 text-[9.5px] font-medium text-lilac-800"
                            >
                              #{tag}
                            </span>
                          ))}
                          <span className="ml-auto inline-flex items-center gap-1 text-[9.5px] text-muted opacity-0 transition-opacity group-hover:opacity-100">
                            Open <PenLine className="h-3 w-3" />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line/70 bg-white/60 px-4 py-3 text-[10.5px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lilac-500" />
            <p>
              {source === 'cloud' ? (
                <>
                  This diary is saved to your Dayora account. Row Level Security limits access to
                  your signed-in user so your entries can sync across devices privately.{' '}
                  <Link to="/app/settings" className="font-medium text-lilac-800 underline-offset-2 hover:underline">
                    Account &amp; settings
                  </Link>
                  .
                </>
              ) : (
                <>
                  This diary is stored in this browser only, so it is private to this device but
                  not yet synced to an account. Sign in to save it privately to Supabase.{' '}
                  <Link to="/app/settings" className="font-medium text-lilac-800 underline-offset-2 hover:underline">
                    Connect an account
                  </Link>
                  .
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function SummaryTile({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  className,
}: {
  icon: LucideIcon
  label: string
  value: string
  hint: string
  tone: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-white p-3.5 shadow-soft sm:p-4',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
        <span className={cn('grid h-6 w-6 place-items-center rounded-lg', tone)}>
          <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        </span>
      </div>
      <p className="mt-2 text-[24px] font-semibold leading-none tracking-[-0.02em] tabular-nums text-ink">
        {value}
      </p>
      <p className="mt-1.5 text-[10px] text-muted">{hint}</p>
    </div>
  )
}

function EmptyState({
  hasEntries,
  onWrite,
  onClear,
}: {
  hasEntries: boolean
  onWrite: () => void
  onClear: () => void
}) {
  return (
    <div className="mt-4 rounded-3xl border border-dashed border-line bg-white/60 px-5 py-10 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-lilac-100 text-lilac-700">
        <BookOpen className="h-5 w-5" strokeWidth={1.7} />
      </span>
      <h2 className="mt-3 font-display text-[24px] text-ink">
        {hasEntries ? 'Nothing matches that search' : 'The first page is yours'}
      </h2>
      <p className="mx-auto mt-1.5 max-w-sm text-[11.5px] leading-relaxed text-muted">
        {hasEntries
          ? 'Try another word, or return to all dates to see everything you have kept.'
          : 'Open a fresh page and write as much or as little as you like. Nothing here is judged.'}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {hasEntries ? (
          <Button variant="outline" size="sm" onClick={onClear}>
            Show all entries
          </Button>
        ) : null}
        <Button size="sm" onClick={onWrite}>
          <Plus className="h-3.5 w-3.5" />
          Write a page
        </Button>
      </div>
    </div>
  )
}
