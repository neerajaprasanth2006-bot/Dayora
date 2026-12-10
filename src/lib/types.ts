/**
 * Shared data shapes for Dayora.
 * These mirror the database tables we will create in Supabase in Stage 2,
 * so moving from this local preview to the real database stays simple.
 */

export type TaskPriority = 'high' | 'medium' | 'low'

export type Task = {
  id: string
  title: string
  notes?: string
  priority: TaskPriority
  /** Calendar day in YYYY-MM-DD form */
  date: string
  /** Optional time in HH:MM (24-hour) form */
  time?: string
  completed: boolean
  /** ISO timestamp of when the task was ticked off */
  completedAt?: string
  tag?: string
  createdAt: string
}

export type HabitTone = 'lilac' | 'mint' | 'sky' | 'peach' | 'blush' | 'sand'
export type HabitIconName = 'water' | 'book' | 'move' | 'moon' | 'pen' | 'leaf'

export type Habit = {
  id: string
  name: string
  tone: HabitTone
  icon: HabitIconName
  createdAt: string
}

export type HabitLog = {
  id: string
  habitId: string
  /** The day the habit was completed */
  date: string
}

export type MoodScore = 1 | 2 | 3 | 4 | 5

export type MoodEntry = {
  id: string
  date: string
  score: MoodScore
  note?: string
}

export type DiaryEntry = {
  id: string
  /** The day this entry belongs to, in YYYY-MM-DD form */
  date: string
  title: string
  body: string
  mood?: MoodScore
  tags: string[]
  createdAt: string
  updatedAt: string
}

export type EventKind = 'meeting' | 'personal' | 'deadline' | 'birthday'

export type CalendarEvent = {
  id: string
  title: string
  date: string
  time?: string
  kind: EventKind
}

export type GoalHorizon = 'daily' | 'weekly' | 'monthly'

export type Goal = {
  id: string
  title: string
  horizon: GoalHorizon
  /** Current value, for example 3 */
  progress: number
  /** Target value, for example 5 */
  target: number
  due?: string
  completed: boolean
}

export type PreviewProfile = {
  firstName: string
  fullName: string
  email: string
}

export type PreviewData = {
  version: number
  seededOn: string
  profile: PreviewProfile
  tasks: Task[]
  habits: Habit[]
  habitLogs: HabitLog[]
  moods: MoodEntry[]
  events: CalendarEvent[]
  goals: Goal[]
  diaryEntries: DiaryEntry[]
}
