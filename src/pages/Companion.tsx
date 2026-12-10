import { useMemo, useState, type FormEvent } from 'react'
import {
  CheckCircle2,
  HeartPulse,
  Lightbulb,
  Send,
  Sparkles,
  Target,
  Wand2,
} from 'lucide-react'
import { PageIntro } from '../components/app/PageIntro'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { Toast } from '../components/ui/Toast'
import { moodMeta } from '../lib/constants'
import { formatLongDate, lastNDays, relativeDay, todayISO } from '../lib/date'
import {
  goalsCompleted,
  habitDoneOn,
  habitsDoneToday,
  moodAverage,
  taskStats,
  weeklyHabitStats,
} from '../lib/metrics'
import { usePreview } from '../lib/preview-store'
import type { PreviewData } from '../lib/types'

function focusPlan(data: PreviewData, today: string): string {
  const stats = taskStats(data.tasks, today)
  const pending = data.tasks
    .filter((task) => task.date === today && !task.completed)
    .sort((a, b) => (a.time ?? '99:99').localeCompare(b.time ?? '99:99'))
    .slice(0, 3)
  const habitsLeft = data.habits.filter((habit) => !habitDoneOn(data.habitLogs, habit.id, today))
  const goal = data.goals.find((item) => !item.completed)

  if (stats.total === 0 && data.habits.length === 0 && !goal) {
    return `There is nothing saved for today yet, and that is a fine starting point. Pick one small task or one habit you want to begin with. ${formatLongDate(today)} still has room in it.`
  }

  const lines = [`A gentle plan for ${formatLongDate(today)}:`]
  if (pending.length > 0) {
    lines.push('', 'Tasks to finish:')
    pending.forEach((task) => {
      lines.push(`• ${task.time ? `${task.time} — ` : ''}${task.title}`)
    })
  } else if (stats.total > 0) {
    lines.push('', 'Your task list for today is already clear. Leave it that way if you can.')
  } else {
    lines.push('', 'No tasks are planned for today. Add one only if it would genuinely help.')
  }

  if (habitsLeft.length > 0) {
    lines.push('', `Habits still waiting: ${habitsLeft.slice(0, 3).map((habit) => habit.name).join(', ')}${habitsLeft.length > 3 ? '…' : ''}.`)
  }
  if (goal) {
    lines.push('', `One goal to keep moving: “${goal.title}” (${goal.progress}/${goal.target}).`)
  }
  lines.push('', 'Keep the next step small enough that it feels kind rather than heavy.')
  return lines.join('\n')
}

function weekReview(data: PreviewData, today: string): string {
  const task = taskStats(data.tasks, today)
  const habit = weeklyHabitStats(data.habits, data.habitLogs, today, 7)
  const mood = moodAverage(data.moods, today, 7)
  const goals = goalsCompleted(data.goals)
  const diaryCount = data.diaryEntries.filter((entry) => entry.date >= lastNDays(7, today)[0]).length
  const lines = [
    'Your last seven days, from saved records only:',
    '',
    `• Tasks today: ${task.done} of ${task.total} complete.`,
    `• Habits this week: ${habit.done} of ${habit.total} check-ins (${habit.rate}%).`,
    `• Mood: ${mood ? `${mood.toFixed(1)}/5 average across saved check-ins` : 'no mood entries yet'}.`,
    `• Goals: ${goals.completed} of ${goals.total} complete.`,
    `• Diary: ${diaryCount} page${diaryCount === 1 ? '' : 's'} written this week.`,
    '',
    data.tasks.length === 0 && data.habits.length === 0 && data.moods.length === 0
      ? 'There is not enough saved data for a deeper pattern yet. A few honest check-ins will make this review more useful.'
      : 'If something is consistently missing, lower the size of the habit instead of lowering your care for it.',
  ]
  return lines.join('\n')
}

function goalNudge(data: PreviewData): string {
  const goal = data.goals.find((item) => !item.completed)
  if (!goal) {
    return 'There are no active goals saved right now. Create one small goal in the Goals page, with a target you can count.'
  }
  const remaining = goal.target - goal.progress
  return [
    `A steady next step for “${goal.title}”:`,
    '',
    `You are at ${goal.progress} of ${goal.target}. That leaves ${remaining}.`,
    remaining > 5
      ? 'Break the remaining work into three sessions rather than one large push. Put the first session in your planner.'
      : 'The finish line is close. Schedule one focused block and stop when the target is met — no need to overrun it.',
    goal.due ? `The deadline is ${relativeDay(goal.due, todayISO())} (${goal.due}).` : 'There is no deadline saved, so choose a realistic one if it would help.',
  ].join('\n')
}

export default function CompanionPage() {
  const { data } = usePreview()
  const today = todayISO()
  const [toast, setToast] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(() => focusPlan(data, today))

  const promptIdeas = useMemo(
    () => ['What should I focus on today?', 'Review my week', 'Help me move a goal forward'],
    [],
  )

  const replyFor = (input: string) => {
    const normalized = input.toLowerCase()
    if (normalized.includes('week') || normalized.includes('review')) return weekReview(data, today)
    if (normalized.includes('goal') || normalized.includes('progress')) return goalNudge(data)
    if (normalized.includes('habit')) {
      const done = habitsDoneToday(data.habits, data.habitLogs, today)
      return `You have checked in ${done} of ${data.habits.length} habits today. ${data.habits.length === 0 ? 'Create one small habit in the Habit tracker, then come back.' : done === data.habits.length ? 'Everything is checked in. That is enough for today.' : 'Choose the smallest remaining habit and do only that one next.'}`
    }
    if (normalized.includes('mood') || normalized.includes('feel')) {
      const average = moodAverage(data.moods, today, 14)
      const latest = [...data.moods].sort((a, b) => b.date.localeCompare(a.date))[0]
      return average
        ? `Your 14-day mood average is ${average.toFixed(1)}/5. ${latest ? `The latest saved entry is ${moodMeta(latest.score)?.label ?? 'saved'} on ${latest.date}${latest.note ? `: “${latest.note}”` : '.'}` : 'Add a check-in to give this more context.'}`
        : 'There are no mood entries saved yet. A single check-in is enough to begin noticing a pattern.'
    }
    return focusPlan(data, today)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!question.trim()) return
    setAnswer(replyFor(question))
    setToast('Local reflection generated')
    setQuestion('')
  }

  return (
    <div className="mx-auto w-full max-w-[1100px]">
      <Toast message={toast} onDone={() => setToast(null)} />
      <PageIntro
        eyebrow="Companion"
        badge="On-device · no external AI key"
        title={
          <>
            A calmer second <span className="italic text-gradient">perspective</span>.
          </>
        }
        description="This companion works only from the records saved in this browser. It can draft a focus plan, review your week and suggest a next step — without sending your private notes anywhere."
      />

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-line/70 bg-gradient-to-br from-lilac-50 via-white to-blush-50 p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-lilac-700 shadow-soft">
                <Sparkles className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-[15px] font-semibold text-ink">Dayora companion</h2>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                  Local suggestions, not a live language model. No API key is configured, so nothing is sent to a third party.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5">
            <div className="flex flex-wrap gap-1.5">
              {promptIdeas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setAnswer(replyFor(idea))}
                  className="rounded-full border border-line bg-white px-3 py-1.5 text-[10.5px] font-medium text-muted transition-colors hover:border-lilac-300 hover:bg-lilac-50 hover:text-ink"
                >
                  {idea}
                </button>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-line/80 bg-lilac-50/30 p-4">
              <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-lilac-800">
                <Wand2 className="h-3 w-3" />
                Local reflection
              </div>
              <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-ink/85">{answer}</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label className="min-w-0 flex-1">
                <span className="sr-only">Ask the companion</span>
                <input
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Ask about today, your week, habits, mood or a goal…"
                  className="h-10 w-full rounded-xl border border-line bg-white px-3 text-[12px] text-ink outline-none focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
                />
              </label>
              <Button type="submit" disabled={!question.trim()}>
                <Send className="h-4 w-4" />
                Reflect
              </Button>
            </form>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <CardHeading title="Try a prompt" description="The companion answers from your current saved data." />
            <div className="mt-3 space-y-2">
              {[
                { label: 'Draft a gentle focus plan', icon: CheckCircle2, run: () => focusPlan(data, today) },
                { label: 'Review my saved week', icon: Lightbulb, run: () => weekReview(data, today) },
                { label: 'Nudge an unfinished goal', icon: Target, run: () => goalNudge(data) },
              ].map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => setAnswer(action.run())}
                  className="flex w-full items-center gap-2.5 rounded-xl border border-line/80 bg-white px-3 py-2.5 text-left text-[11.5px] font-medium text-ink transition-colors hover:border-lilac-200 hover:bg-lilac-50/50"
                >
                  <action.icon className="h-3.5 w-3.5 shrink-0 text-lilac-600" />
                  {action.label}
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <CardHeading title="What it can and cannot do" />
            <ul className="mt-3 space-y-2.5 text-[10.5px] leading-relaxed text-muted">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-mint-600" />Reads the task, habit, mood, goal and diary records already saved on this device.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-mint-600" />Builds simple plans and reflections with transparent rules.</li>
              <li className="flex gap-2"><HeartPulse className="mt-0.5 h-3 w-3 shrink-0 text-blush-500" />It is not a live AI model, therapist or medical service.</li>
              <li className="flex gap-2"><Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-sand-600" />A Gemini-style AI integration would need a server-side secret and is intentionally not exposed in the frontend.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
