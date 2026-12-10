import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from './auth'
import { supabase } from './supabase'
import { usePreview } from './preview-store'
import type { DiaryEntry, MoodScore } from './types'

export type SaveDiaryInput = {
  id?: string
  date: string
  title: string
  body: string
  mood?: MoodScore
  tags: string[]
}

type DiaryContextValue = {
  entries: DiaryEntry[]
  loading: boolean
  saving: boolean
  error: string | null
  source: 'cloud' | 'local'
  saveDiaryEntry: (input: SaveDiaryInput) => Promise<{ id: string | null; error: string | null }>
  deleteDiaryEntry: (id: string) => Promise<{ error: string | null }>
  refresh: () => Promise<void>
  clearError: () => void
}

const DiaryContext = createContext<DiaryContextValue | null>(null)

type DiaryRow = {
  id: string
  user_id: string
  entry_date: string
  title: string | null
  body: string | null
  mood: number | null
  tags: string[] | null
  created_at: string
  updated_at: string
}

function mapRow(row: DiaryRow): DiaryEntry {
  const mood =
    typeof row.mood === 'number' && row.mood >= 1 && row.mood <= 5
      ? (row.mood as MoodScore)
      : undefined
  return {
    id: row.id,
    date: row.entry_date,
    title: row.title ?? '',
    body: row.body ?? '',
    mood,
    tags: Array.isArray(row.tags) ? row.tags.filter(Boolean) : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function normaliseTags(tags: string[]): string[] {
  const seen = new Set<string>()
  return tags
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, 8)
}

export function DiaryProvider({ children }: { children: ReactNode }) {
  const { user, configured } = useAuth()
  const preview = usePreview()

  const cloudMode = Boolean(configured && supabase && user)
  const [cloudEntries, setCloudEntries] = useState<DiaryEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!cloudMode || !supabase || !user) {
      setCloudEntries([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error: fetchError } = await supabase
      .from('diary_entries')
      .select('id,user_id,entry_date,title,body,mood,tags,created_at,updated_at')
      .eq('user_id', user.id)
      .order('entry_date', { ascending: false })
      .order('updated_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setCloudEntries([])
    } else {
      setError(null)
      setCloudEntries((data as DiaryRow[]).map(mapRow))
    }
    setLoading(false)
  }, [cloudMode, user])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const saveDiaryEntry = useCallback<DiaryContextValue['saveDiaryEntry']>(
    async (input) => {
      const title = input.title.trim() || 'Untitled reflection'
      const body = input.body.trim()
      const tags = normaliseTags(input.tags)
      const mood = input.mood ?? null

      if (!cloudMode || !supabase || !user) {
        const id = preview.saveDiaryEntry({ ...input, title, body, tags, mood: input.mood })
        return { id, error: null }
      }

      setSaving(true)
      const payload = {
        user_id: user.id,
        entry_date: input.date,
        title,
        body,
        mood,
        tags,
      }

      if (input.id) {
        const { data, error: updateError } = await supabase
          .from('diary_entries')
          .update(payload)
          .eq('id', input.id)
          .eq('user_id', user.id)
          .select('id,user_id,entry_date,title,body,mood,tags,created_at,updated_at')
          .single()

        setSaving(false)
        if (updateError) {
          setError(updateError.message)
          return { id: null, error: updateError.message }
        }
        const mapped = mapRow(data as DiaryRow)
        setCloudEntries((prev) => [mapped, ...prev.filter((e) => e.id !== mapped.id)])
        return { id: mapped.id, error: null }
      }

      const { data, error: insertError } = await supabase
        .from('diary_entries')
        .insert(payload)
        .select('id,user_id,entry_date,title,body,mood,tags,created_at,updated_at')
        .single()

      setSaving(false)
      if (insertError) {
        setError(insertError.message)
        return { id: null, error: insertError.message }
      }
      const mapped = mapRow(data as DiaryRow)
      setCloudEntries((prev) => [mapped, ...prev.filter((e) => e.id !== mapped.id)])
      return { id: mapped.id, error: null }
    },
    [cloudMode, preview, user],
  )

  const deleteDiaryEntry = useCallback<DiaryContextValue['deleteDiaryEntry']>(
    async (id) => {
      if (!cloudMode || !supabase || !user) {
        preview.deleteDiaryEntry(id)
        return { error: null }
      }

      setSaving(true)
      const { error: deleteError } = await supabase
        .from('diary_entries')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
      setSaving(false)

      if (deleteError) {
        setError(deleteError.message)
        return { error: deleteError.message }
      }
      setCloudEntries((prev) => prev.filter((entry) => entry.id !== id))
      return { error: null }
    },
    [cloudMode, preview, user],
  )

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo<DiaryContextValue>(
    () => ({
      entries: cloudMode ? cloudEntries : preview.data.diaryEntries,
      loading: cloudMode ? loading : false,
      saving,
      error,
      source: cloudMode ? 'cloud' : 'local',
      saveDiaryEntry,
      deleteDiaryEntry,
      refresh,
      clearError,
    }),
    [cloudMode, cloudEntries, preview.data.diaryEntries, loading, saving, error, saveDiaryEntry, deleteDiaryEntry, refresh, clearError],
  )

  return <DiaryContext.Provider value={value}>{children}</DiaryContext.Provider>
}

export function useDiary(): DiaryContextValue {
  const context = useContext(DiaryContext)
  if (!context) {
    throw new Error('useDiary must be used inside <DiaryProvider>.')
  }
  return context
}
