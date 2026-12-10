import { addDaysISO, lastNDays, todayISO } from './date'
import type {
  CalendarEvent,
  DiaryEntry,
  Goal,
  Habit,
  HabitLog,
  MoodEntry,
  MoodScore,
  Task,
} from './types'

/**
 * Pure functions that turn saved records into numbers for the dashboard.
 * Every chart and percentage in Dayora calls these — no random values.
 */

export function tasksOnDate(tasks: Task[], date: string): Task[] {
  return tasks.filter((task) => task.date === date)
}

export function taskStats(tasks: Task[], date = todayISO()) {
  const list = tasksOnDate(tasks, date)
  const done = list.filter((task) => task.completed).length
  return {
    total: list.length,
    done,
    pending: list.length - done,
    rate: list.length === 0 ? 0 : Math.round((done / list.length) * 100),
  }
}

export function habitDoneOn(logs: HabitLog[], habitId: string, date: string): boolean {
  return logs.some((log) => log.habitId === habitId && log.date === date)
}

export function habitWeek(logs: HabitLog[], habitId: string, end = todayISO(), days = 7): boolean[] {
  return lastNDays(days, end).map((date) => habitDoneOn(logs, habitId, date))
}

export function weeklyHabitStats(habits: Habit[], logs: HabitLog[], end = todayISO(), days = 7) {
  const dates = lastNDays(days, end)
  let done = 0
  habits.forEach((habit) => {
    dates.forEach((date) => {
      if (habitDoneOn(logs, habit.id, date)) done += 1
    })
  })
  const total = habits.length * days
  return { done, total, rate: total === 0 ? 0 : Math.round((done / total) * 100) }
}

export function habitConsistency(habits: Habit[], logs: HabitLog[], end = todayISO(), days = 30) {
  return weeklyHabitStats(habits, logs, end, days)
}

export function habitStreak(logs: HabitLog[], habitId: string, today = todayISO()): number {
  const completedDays = new Set(
    logs.filter((log) => log.habitId === habitId).map((log) => log.date),
  )

  // If today is not logged yet, a streak can still be alive if yesterday was.
  let cursor = completedDays.has(today) ? today : addDaysISO(today, -1)
  let streak = 0

  while (completedDays.has(cursor) && streak < 3650) {
    streak += 1
    cursor = addDaysISO(cursor, -1)
  }

  return streak
}

export function bestHabitStreak(habits: Habit[], logs: HabitLog[], today = todayISO()) {
  let best: { habit: Habit | null; streak: number } = { habit: null, streak: 0 }
  habits.forEach((habit) => {
    const streak = habitStreak(logs, habit.id, today)
    if (streak > best.streak) best = { habit, streak }
  })
  return best
}

export function habitsDoneToday(habits: Habit[], logs: HabitLog[], today = todayISO()) {
  return habits.filter((habit) => habitDoneOn(logs, habit.id, today)).length
}

export function moodSeries(moods: MoodEntry[], end = todayISO(), days = 14) {
  const byDate = new Map(moods.map((mood) => [mood.date, mood.score]))
  return lastNDays(days, end).map((date) => ({ date, score: byDate.get(date) }))
}

export function moodAverage(moods: MoodEntry[], end = todayISO(), days = 14): number {
  const series = moodSeries(moods, end, days).filter(
    (entry): entry is { date: string; score: MoodScore } => entry.score !== undefined,
  )
  if (series.length === 0) return 0
  const total = series.reduce((sum, entry) => sum + entry.score, 0)
  return Math.round((total / series.length) * 10) / 10
}

export function upcomingEvents(events: CalendarEvent[], limit = 4, from = todayISO()) {
  return events
    .filter((event) => event.date >= from)
    .sort((a, b) => `${a.date}T${a.time ?? '23:59'}`.localeCompare(`${b.date}T${b.time ?? '23:59'}`))
    .slice(0, limit)
}

export function goalsCompleted(goals: Goal[]) {
  const completed = goals.filter((goal) => goal.completed).length
  return { completed, total: goals.length }
}

/** Total completed tasks for a set of calendar days. Used by the preview chart. */
export function completedTasksBetween(tasks: Task[], startISO: string, endISO: string) {
  return tasks.filter(
    (task) => task.completed && task.date >= startISO && task.date <= endISO,
  ).length
}

/** Newest entry first. Two entries on the same day fall back to update time. */
export function sortedDiaryEntries(entries: DiaryEntry[]): DiaryEntry[] {
  return [...entries].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.updatedAt.localeCompare(a.updatedAt) ||
      b.createdAt.localeCompare(a.createdAt),
  )
}

export function recentDiaryEntries(entries: DiaryEntry[], limit = 2): DiaryEntry[] {
  return sortedDiaryEntries(entries).slice(0, limit)
}

export function diaryStats(entries: DiaryEntry[], today = todayISO()) {
  const dates = new Set(entries.map((entry) => entry.date))
  const monthPrefix = today.slice(0, 7)

  let cursor = dates.has(today) ? today : addDaysISO(today, -1)
  let streak = 0
  while (dates.has(cursor) && streak < 3650) {
    streak += 1
    cursor = addDaysISO(cursor, -1)
  }

  const thisMonth = entries.filter((entry) => entry.date.startsWith(monthPrefix)).length
  const months = new Set(entries.map((entry) => entry.date.slice(0, 7)))

  return {
    total: entries.length,
    thisMonth,
    months: months.size,
    streak,
  }
}
