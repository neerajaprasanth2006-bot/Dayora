import { moodMeta } from '../../../lib/constants'
import type { MoodScore } from '../../../lib/types'
import { cn } from '../../../lib/utils'

/** A small, quiet mood indicator used in diary lists and recent-entry cards. */
export function MoodDot({ score, className }: { score?: MoodScore; className?: string }) {
  const meta = moodMeta(score)

  if (!meta) {
    return (
      <span
        title="No mood attached"
        aria-label="No mood attached"
        className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full bg-line', className)}
      />
    )
  }

  return (
    <span
      title={meta.label}
      aria-label={`Mood: ${meta.label}`}
      className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', className)}
      style={{ backgroundColor: meta.hex }}
    />
  )
}
