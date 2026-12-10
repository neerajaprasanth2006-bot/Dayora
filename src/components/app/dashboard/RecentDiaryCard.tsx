import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, PenLine, Plus } from 'lucide-react'
import { formatShortDate, relativeDay, todayISO } from '../../../lib/date'
import { recentDiaryEntries } from '../../../lib/metrics'
import { useDiary } from '../../../lib/diary-store'
import { Card, CardHeading } from '../../ui/Card'
import { MoodDot } from '../diary/MoodDot'

function snippet(body: string, max = 92): string {
  const clean = body.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean
}

/** Recent diary pages on the dashboard — real entries, never placeholders. */
export function RecentDiaryCard() {
  const { entries, source } = useDiary()
  const today = todayISO()
  const recent = recentDiaryEntries(entries, 2)

  return (
    <Card className="p-4 sm:p-5">
      <CardHeading
        title="From your diary"
        description={source === 'cloud' ? 'The last pages you kept, synced to your account.' : 'The last pages you kept. Private to this browser for now.'}
        action={
          <Link
            to="/app/diary"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1.5 text-[10.5px] font-medium text-muted transition-colors hover:border-lilac-300 hover:text-ink"
          >
            Open diary
            <ArrowRight className="h-3 w-3" />
          </Link>
        }
      />

      {recent.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-line bg-lilac-50/40 px-4 py-6 text-center">
          <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-white text-lilac-700 shadow-soft">
            <BookOpen className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <p className="mt-2 text-[11.5px] text-muted">No pages yet. The first one is yours.</p>
          <Link
            to="/app/diary"
            className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-lilac-800 hover:underline"
          >
            <Plus className="h-3 w-3" />
            Write today's page
          </Link>
        </div>
      ) : (
        <div className="mt-3 space-y-1.5">
          {recent.map((entry) => (
            <Link
              key={entry.id}
              to="/app/diary"
              className="group flex items-start gap-2.5 rounded-xl border border-transparent px-2 py-2 transition-colors hover:border-line hover:bg-lilac-50/50"
            >
              <MoodDot score={entry.mood} className="mt-1.5" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium text-ink">{entry.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[10.5px] leading-relaxed text-muted">
                  {snippet(entry.body)}
                </p>
                <p className="mt-1 text-[9px] uppercase tracking-wide text-muted">
                  {relativeDay(entry.date, today)} · {formatShortDate(entry.date)}
                </p>
              </div>
            </Link>
          ))}

          <Link
            to="/app/diary"
            className="flex items-center justify-center gap-1.5 rounded-xl border border-line/70 bg-white px-2 py-2 text-[11px] font-medium text-lilac-800 transition-colors hover:border-lilac-300"
          >
            <PenLine className="h-3 w-3" />
            Write a new page
          </Link>
        </div>
      )}
    </Card>
  )
}
