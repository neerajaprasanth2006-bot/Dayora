import { todayISO } from './date'
import type { PreviewData } from './types'

/**
 * Version of the locally stored workspace shape. Bump this when the persisted
 * structure changes so older data can be migrated safely.
 */
export const PREVIEW_VERSION = 4

/**
 * A clean workspace for a new user. No sample records are added — every task,
 * event, habit, goal, mood and diary entry in the app comes from the person
 * using it.
 */
export function createEmptyData(profile?: PreviewData['profile']): PreviewData {
  return {
    version: PREVIEW_VERSION,
    seededOn: todayISO(),
    profile: profile ?? { firstName: 'Friend', fullName: 'Friend', email: '' },
    tasks: [],
    habits: [],
    habitLogs: [],
    moods: [],
    events: [],
    goals: [],
    diaryEntries: [],
  }
}
