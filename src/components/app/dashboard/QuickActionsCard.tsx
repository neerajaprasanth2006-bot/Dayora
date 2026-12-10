import { Flame, HeartPulse, Plus, RotateCcw } from 'lucide-react'
import { Card, CardHeading } from '../../ui/Card'

export function QuickActionsCard({
  onAddTask,
  onLogMood,
  onCheckHabits,
  onReset,
}: {
  onAddTask: () => void
  onLogMood: () => void
  onCheckHabits: () => void
  onReset: () => void
}) {
  const actions = [
    {
      label: 'New task',
      hint: 'Plan one thing',
      icon: Plus,
      tone: 'bg-lilac-100 text-lilac-700',
      onClick: onAddTask,
    },
    {
      label: 'Log mood',
      hint: 'One check-in',
      icon: HeartPulse,
      tone: 'bg-blush-100 text-blush-700',
      onClick: onLogMood,
    },
    {
      label: 'Check habits',
      hint: 'Keep the rhythm',
      icon: Flame,
      tone: 'bg-peach-100 text-peach-700',
      onClick: onCheckHabits,
    },
    {
      label: 'Reset workspace',
      hint: 'Clear tasks & moods',
      icon: RotateCcw,
      tone: 'bg-sand-100 text-sand-700',
      onClick: onReset,
    },
  ]

  return (
    <Card className="p-5">
      <CardHeading title="Quick actions" description="Shortcuts for a gentler day." />
      <div className="mt-3 grid grid-cols-2 gap-2">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className="group flex flex-col items-start gap-2 rounded-2xl border border-line/80 bg-white p-3 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-lilac-300 hover:shadow-soft"
          >
            <span className={`grid h-8 w-8 place-items-center rounded-xl ${action.tone}`}>
              <action.icon className="h-3.5 w-3.5" />
            </span>
            <span>
              <span className="block text-[11.5px] font-medium leading-tight text-ink">
                {action.label}
              </span>
              <span className="mt-0.5 block text-[9.5px] text-muted">{action.hint}</span>
            </span>
          </button>
        ))}
      </div>
    </Card>
  )
}
