import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createEmptyData, PREVIEW_VERSION } from './seed'
import { todayISO } from './date'
import type {
  CalendarEvent,
  DiaryEntry,
  Goal,
  Habit,
  MoodScore,
  PreviewData,
  TaskPriority,
} from './types'

const STORAGE_KEY = 'dayora:preview:v1'

/**
 * The Stage 1 preview store.
 * It keeps sample records in localStorage so the dashboard is genuinely
 * interactive. Stage 2 swaps this for Supabase (auth + PostgreSQL + RLS).
 */

type AddTaskInput = {
  id?: string
  title: string
  priority?: TaskPriority
  time?: string
  tag?: string
  notes?: string
  date?: string
  completed?: boolean
}

type SaveEventInput = {
  id?: string
  title: string
  date: string
  time?: string
  kind?: CalendarEvent['kind']
}

type SaveHabitInput = {
  id?: string
  name: string
  tone?: Habit['tone']
  icon?: Habit['icon']
}

type SaveGoalInput = {
  id?: string
  title: string
  horizon: Goal['horizon']
  progress: number
  target: number
  due?: string
  completed?: boolean
}

type SaveMoodInput = {
  id?: string
  date: string
  score: MoodScore
  note?: string
}

type SaveDiaryInput = {
  id?: string
  date: string
  title: string
  body: string
  mood?: MoodScore
  tags: string[]
}

type ProfileInput = {
  firstName: string
  fullName: string
}

type PreviewContextValue = {
  data: PreviewData
  addTask: (input: AddTaskInput) => void
  saveTask: (input: AddTaskInput) => string
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  saveEvent: (input: SaveEventInput) => string
  deleteEvent: (id: string) => void
  saveHabit: (input: SaveHabitInput) => string
  deleteHabit: (id: string) => void
  toggleHabit: (habitId: string, date?: string) => void
  setTodayMood: (score: MoodScore) => void
  saveMood: (input: SaveMoodInput) => string
  deleteMood: (id: string) => void
  saveGoal: (input: SaveGoalInput) => string
  deleteGoal: (id: string) => void
  setGoalProgress: (id: string, progress: number) => void
  saveDiaryEntry: (input: SaveDiaryInput) => string
  deleteDiaryEntry: (id: string) => void
  updateProfile: (input: ProfileInput) => void
  resetPreview: () => void
}

const PreviewContext = createContext<PreviewContextValue | null>(null)

function makeId(prefix: string): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

const SEED_HABIT_IDS = new Set([
  'habit-water',
  'habit-read',
  'habit-move',
  'habit-screens',
  'habit-journal',
])

function isSeededRecord(id: string): boolean {
  return (
    /^task-(today-\d+|\d{4}-\d{2}-\d{2}-\d+)$/.test(id) ||
    /^diary-\d+$/.test(id) ||
    /^mood-\d+$/.test(id) ||
    /^event-\d+$/.test(id) ||
    /^goal-\d+$/.test(id) ||
    /^log-habit-/.test(id)
  )
}

function migratePreviewData(parsed: PreviewData): PreviewData {
  const empty = createEmptyData()
  const seededProfile = parsed.profile?.email === 'aanya@preview.dayora.app'
  return {
    ...empty,
    profile: seededProfile ? empty.profile : parsed.profile,
    tasks: parsed.tasks.filter((task) => !isSeededRecord(task.id)),
    habits: parsed.habits.filter((habit) => !SEED_HABIT_IDS.has(habit.id)),
    habitLogs: parsed.habitLogs.filter((log) => !isSeededRecord(log.id)),
    moods: parsed.moods.filter((mood) => !isSeededRecord(mood.id)),
    events: parsed.events.filter((event) => !isSeededRecord(event.id)),
    goals: parsed.goals.filter((goal) => !isSeededRecord(goal.id)),
    diaryEntries: parsed.diaryEntries.filter((entry) => !isSeededRecord(entry.id)),
  }
}

function loadPreviewData(): PreviewData {
  if (typeof window === 'undefined') return createEmptyData()

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PreviewData
      const isValid =
        parsed &&
        Array.isArray(parsed.tasks) &&
        Array.isArray(parsed.habits) &&
        Array.isArray(parsed.habitLogs) &&
        Array.isArray(parsed.moods) &&
        Array.isArray(parsed.events) &&
        Array.isArray(parsed.goals) &&
        Array.isArray(parsed.diaryEntries)

      if (isValid && parsed.version === PREVIEW_VERSION) return parsed
      if (isValid) return migratePreviewData(parsed)
    }
  } catch {
    // Corrupted storage or private mode - start with a clean workspace.
  }

  return createEmptyData()
}

export function PreviewProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PreviewData>(loadPreviewData)

  // Persist every change. This is what makes the preview survive a refresh.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Storage can be unavailable (private browsing). The app still works in memory.
    }
  }, [data])

  const saveTask = useCallback((input: AddTaskInput): string => {
    const title = input.title.trim()
    if (!title) return input.id ?? ''
    const id = input.id ?? makeId('task')
    const now = new Date().toISOString()
    setData((previous) => {
      const existing = previous.tasks.find((task) => task.id === id)
      const next: import('./types').Task = {
        id,
        title,
        notes: input.notes?.trim() || undefined,
        priority: input.priority ?? existing?.priority ?? 'medium',
        date: input.date ?? existing?.date ?? todayISO(),
        time: input.time || undefined,
        completed: input.completed ?? existing?.completed ?? false,
        completedAt:
          (input.completed ?? existing?.completed ?? false)
            ? existing?.completedAt ?? now
            : undefined,
        tag: input.tag?.trim() || undefined,
        createdAt: existing?.createdAt ?? now,
      }
      return {
        ...previous,
        tasks: existing
          ? previous.tasks.map((task) => (task.id === id ? next : task))
          : [next, ...previous.tasks],
      }
    })
    return id
  }, [])

  const addTask = useCallback((input: AddTaskInput) => {
    void saveTask({ ...input, id: undefined })
  }, [saveTask])

  const toggleTask = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      tasks: previous.tasks.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: task.completed ? undefined : new Date().toISOString(),
            }
          : task,
      ),
    }))
  }, [])

  const deleteTask = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      tasks: previous.tasks.filter((task) => task.id !== id),
    }))
  }, [])

  const saveEvent = useCallback((input: SaveEventInput): string => {
    const title = input.title.trim()
    if (!title) return input.id ?? ''
    const id = input.id ?? makeId('event')
    setData((previous) => {
      const existing = previous.events.find((event) => event.id === id)
      const next: import('./types').CalendarEvent = {
        id,
        title,
        date: input.date,
        time: input.time || undefined,
        kind: input.kind ?? existing?.kind ?? 'personal',
      }
      return {
        ...previous,
        events: existing
          ? previous.events.map((event) => (event.id === id ? next : event))
          : [...previous.events, next],
      }
    })
    return id
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setData((previous) => ({ ...previous, events: previous.events.filter((event) => event.id !== id) }))
  }, [])

  const saveHabit = useCallback((input: SaveHabitInput): string => {
    const name = input.name.trim()
    if (!name) return input.id ?? ''
    const id = input.id ?? makeId('habit')
    const now = new Date().toISOString()
    setData((previous) => {
      const existing = previous.habits.find((habit) => habit.id === id)
      const next: import('./types').Habit = {
        id,
        name,
        tone: input.tone ?? existing?.tone ?? 'lilac',
        icon: input.icon ?? existing?.icon ?? 'leaf',
        createdAt: existing?.createdAt ?? now,
      }
      return {
        ...previous,
        habits: existing
          ? previous.habits.map((habit) => (habit.id === id ? next : habit))
          : [...previous.habits, next],
      }
    })
    return id
  }, [])

  const deleteHabit = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      habits: previous.habits.filter((habit) => habit.id !== id),
      habitLogs: previous.habitLogs.filter((log) => log.habitId !== id),
    }))
  }, [])

  const saveGoal = useCallback((input: SaveGoalInput): string => {
    const title = input.title.trim()
    if (!title) return input.id ?? ''
    const id = input.id ?? makeId('goal')
    const target = Math.max(1, input.target || 1)
    const progress = Math.min(target, Math.max(0, input.progress || 0))
    setData((previous) => {
      const existing = previous.goals.find((goal) => goal.id === id)
      const next: import('./types').Goal = {
        id,
        title,
        horizon: input.horizon,
        progress,
        target,
        due: input.due || undefined,
        completed: input.completed ?? progress >= target,
      }
      return {
        ...previous,
        goals: existing ? previous.goals.map((goal) => (goal.id === id ? next : goal)) : [...previous.goals, next],
      }
    })
    return id
  }, [])

  const deleteGoal = useCallback((id: string) => {
    setData((previous) => ({ ...previous, goals: previous.goals.filter((goal) => goal.id !== id) }))
  }, [])

  const setGoalProgress = useCallback((id: string, progress: number) => {
    setData((previous) => ({
      ...previous,
      goals: previous.goals.map((goal) => {
        if (goal.id !== id) return goal
        const next = Math.min(goal.target, Math.max(0, progress))
        return { ...goal, progress: next, completed: next >= goal.target }
      }),
    }))
  }, [])

  const toggleHabit = useCallback((habitId: string, date = todayISO()) => {
    setData((previous) => {
      const exists = previous.habitLogs.some(
        (log) => log.habitId === habitId && log.date === date,
      )
      return {
        ...previous,
        habitLogs: exists
          ? previous.habitLogs.filter((log) => !(log.habitId === habitId && log.date === date))
          : [...previous.habitLogs, { id: makeId('log'), habitId, date }],
      }
    })
  }, [])

  const saveMood = useCallback((input: SaveMoodInput): string => {
    const id = input.id ?? makeId('mood')
    const note = input.note?.trim() || undefined
    setData((previous) => {
      const byId = previous.moods.find((mood) => mood.id === id)
      const byDate = previous.moods.find((mood) => mood.date === input.date)
      const existing = byId ?? byDate
      const next: import('./types').MoodEntry = {
        id: existing?.id ?? id,
        date: input.date,
        score: input.score,
        note,
      }
      return {
        ...previous,
        moods: existing
          ? previous.moods.map((mood) => (mood.id === existing.id ? next : mood))
          : [...previous.moods, next],
      }
    })
    return id
  }, [])

  const setTodayMood = useCallback((score: MoodScore) => {
    saveMood({ date: todayISO(), score })
  }, [saveMood])

  const deleteMood = useCallback((id: string) => {
    setData((previous) => ({ ...previous, moods: previous.moods.filter((mood) => mood.id !== id) }))
  }, [])

  const saveDiaryEntry = useCallback((input: SaveDiaryInput): string => {
    const id = input.id ?? makeId('diary')
    const now = new Date().toISOString()
    const title = input.title.trim() || 'Untitled reflection'
    const body = input.body.trim()

    const seen = new Set<string>()
    const tags = input.tags
      .map((tag) => tag.trim())
      .filter(Boolean)
      .filter((tag) => {
        const key = tag.toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, 8)

    setData((previous) => {
      const existing = previous.diaryEntries.find((entry) => entry.id === id)
      const nextEntry: DiaryEntry = {
        id,
        date: input.date,
        title,
        body,
        mood: input.mood,
        tags,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      }

      return {
        ...previous,
        diaryEntries: existing
          ? previous.diaryEntries.map((entry) => (entry.id === id ? nextEntry : entry))
          : [nextEntry, ...previous.diaryEntries],
      }
    })

    return id
  }, [])

  const deleteDiaryEntry = useCallback((id: string) => {
    setData((previous) => ({
      ...previous,
      diaryEntries: previous.diaryEntries.filter((entry) => entry.id !== id),
    }))
  }, [])

  const updateProfile = useCallback((input: ProfileInput) => {
    setData((previous) => {
      const firstName = input.firstName.trim() || previous.profile.firstName
      const fullName = input.fullName.trim() || firstName
      return {
        ...previous,
        profile: { ...previous.profile, firstName, fullName },
      }
    })
  }, [])

  const resetPreview = useCallback(() => {
    setData((previous) => {
      // Clear workspace records without touching the profile or diary.
      const fresh = createEmptyData(previous.profile)
      return {
        ...fresh,
        diaryEntries: previous.diaryEntries,
      }
    })
  }, [])

  const value = useMemo(
    () => ({
      data,
      addTask,
      saveTask,
      toggleTask,
      deleteTask,
      saveEvent,
      deleteEvent,
      saveHabit,
      deleteHabit,
      toggleHabit,
      setTodayMood,
      saveMood,
      deleteMood,
      saveGoal,
      deleteGoal,
      setGoalProgress,
      saveDiaryEntry,
      deleteDiaryEntry,
      updateProfile,
      resetPreview,
    }),
    [
      data,
      addTask,
      saveTask,
      toggleTask,
      deleteTask,
      saveEvent,
      deleteEvent,
      saveHabit,
      deleteHabit,
      toggleHabit,
      setTodayMood,
      saveMood,
      deleteMood,
      saveGoal,
      deleteGoal,
      setGoalProgress,
      saveDiaryEntry,
      deleteDiaryEntry,
      updateProfile,
      resetPreview,
    ],
  )

  return <PreviewContext.Provider value={value}>{children}</PreviewContext.Provider>
}

export function usePreview(): PreviewContextValue {
  const context = useContext(PreviewContext)
  if (!context) {
    throw new Error('usePreview must be used inside <PreviewProvider>.')
  }
  return context
}
