import type { EventKind, HabitTone, MoodScore, TaskPriority } from './types'

/** Priority styling used in task rows and selects. */
export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; dot: string; chip: string; ring: string }
> = {
  high: {
    label: 'High',
    dot: 'bg-blush-500',
    chip: 'bg-blush-100 text-blush-700',
    ring: 'focus:ring-blush-500/30',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-sand-500',
    chip: 'bg-sand-100 text-sand-700',
    ring: 'focus:ring-sand-500/30',
  },
  low: {
    label: 'Low',
    dot: 'bg-mint-500',
    chip: 'bg-mint-100 text-mint-700',
    ring: 'focus:ring-mint-500/30',
  },
}

/** Soft pastel tints for habits. Full class strings are kept here so Tailwind
 * can see them while building the CSS. */
export const HABIT_TONE_META: Record<
  HabitTone,
  { tile: string; dot: string; bar: string; soft: string }
> = {
  lilac: {
    tile: 'bg-lilac-100 text-lilac-700',
    dot: 'bg-lilac-500',
    bar: 'bg-lilac-400',
    soft: 'bg-lilac-50',
  },
  mint: {
    tile: 'bg-mint-100 text-mint-700',
    dot: 'bg-mint-500',
    bar: 'bg-mint-500',
    soft: 'bg-mint-100/60',
  },
  sky: {
    tile: 'bg-sky-100 text-sky-700',
    dot: 'bg-sky-500',
    bar: 'bg-sky-500',
    soft: 'bg-sky-100/60',
  },
  peach: {
    tile: 'bg-peach-100 text-peach-700',
    dot: 'bg-peach-500',
    bar: 'bg-peach-500',
    soft: 'bg-peach-100/60',
  },
  blush: {
    tile: 'bg-blush-100 text-blush-700',
    dot: 'bg-blush-500',
    bar: 'bg-blush-500',
    soft: 'bg-blush-100/60',
  },
  sand: {
    tile: 'bg-sand-100 text-sand-700',
    dot: 'bg-sand-500',
    bar: 'bg-sand-500',
    soft: 'bg-sand-100/60',
  },
}

export const HABIT_TONE_HEX: Record<HabitTone, string> = {
  lilac: '#9b7df0',
  mint: '#5fb8a8',
  sky: '#6aa9e0',
  peach: '#e8a06a',
  blush: '#e58aae',
  sand: '#d9b26a',
}

export const MOOD_OPTIONS: Array<{
  score: MoodScore
  label: string
  hex: string
  soft: string
}> = [
  { score: 1, label: 'Low', hex: '#96a3c2', soft: '#eef1f8' },
  { score: 2, label: 'Tender', hex: '#b9a4e8', soft: '#f3eefe' },
  { score: 3, label: 'Steady', hex: '#7fc4b6', soft: '#eaf7f4' },
  { score: 4, label: 'Bright', hex: '#e8b168', soft: '#fdf3e4' },
  { score: 5, label: 'Radiant', hex: '#e58aae', soft: '#fceef4' },
]

export function moodMeta(score?: MoodScore) {
  return MOOD_OPTIONS.find((mood) => mood.score === score)
}

export const EVENT_KIND_META: Record<
  EventKind,
  { label: string; tile: string; dot: string }
> = {
  meeting: {
    label: 'Meeting',
    tile: 'bg-lilac-100 text-lilac-700',
    dot: 'bg-lilac-500',
  },
  personal: {
    label: 'Personal',
    tile: 'bg-mint-100 text-mint-700',
    dot: 'bg-mint-500',
  },
  deadline: {
    label: 'Deadline',
    tile: 'bg-peach-100 text-peach-700',
    dot: 'bg-peach-500',
  },
  birthday: {
    label: 'Celebration',
    tile: 'bg-blush-100 text-blush-700',
    dot: 'bg-blush-500',
  },
}
