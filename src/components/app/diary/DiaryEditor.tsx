import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Check,
  Cloud,
  Eye,
  Maximize2,
  Minimize2,
  Save,
  Trash2,
} from 'lucide-react'
import { MOOD_OPTIONS, moodMeta } from '../../../lib/constants'
import { formatFullDate, todayISO } from '../../../lib/date'
import { useDiary } from '../../../lib/diary-store'
import type { DiaryEntry, MoodScore } from '../../../lib/types'
import { cn } from '../../../lib/utils'
import { Button } from '../../ui/Button'

function parseTags(value: string): string[] {
  const seen = new Set<string>()
  return value
    .split(/[,\n]/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .filter((tag) => {
      const key = tag.toLowerCase()
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

/**
 * The writing surface. It is deliberately quiet: a date, a title, an optional
 * mood and tags, then the page itself. Focus mode hides the metadata so only
 * the writing remains.
 */
export function DiaryEditor({
  entry,
  initialDate,
  onBack,
  onSaved,
  onDeleted,
}: {
  entry: DiaryEntry | null
  initialDate: string
  onBack: () => void
  onSaved: (message: string) => void
  onDeleted: (message: string) => void
}) {
  const { saveDiaryEntry, deleteDiaryEntry, source } = useDiary()

  const [date, setDate] = useState(entry?.date ?? initialDate ?? todayISO())
  const [title, setTitle] = useState(entry?.title ?? '')
  const [body, setBody] = useState(entry?.body ?? '')
  const [mood, setMood] = useState<MoodScore | undefined>(entry?.mood)
  const [tagsInput, setTagsInput] = useState((entry?.tags ?? []).join(', ') ?? '')
  const [focusMode, setFocusMode] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = Boolean(entry)
  const tags = useMemo(() => parseTags(tagsInput), [tagsInput])
  const wordCount = useMemo(
    () => body.trim().split(/\s+/).filter(Boolean).length,
    [body],
  )

  const originalTags = (entry?.tags ?? []).join(', ') ?? ''
  const isDirty =
    date !== (entry?.date ?? initialDate ?? todayISO()) ||
    title !== (entry?.title ?? '') ||
    body !== (entry?.body ?? '') ||
    (mood ?? null) !== (entry?.mood ?? null) ||
    tagsInput !== originalTags

  const canSave = title.trim().length > 0 || body.trim().length > 0

  const handleBack = () => {
    if (isDirty) {
      setConfirmDiscard(true)
      return
    }
    onBack()
  }

  const handleSave = async () => {
    if (!canSave) {
      setError('Add a title or a few words before saving this page.')
      return
    }
    setError(null)
    const result = await saveDiaryEntry({
      id: entry?.id,
      date,
      title,
      body,
      mood,
      tags,
    })
    if (result.error) {
      setError(result.error)
      return
    }
    onSaved(isEditing ? 'Entry updated' : 'Entry saved to your diary')
  }

  const handleDelete = async () => {
    if (!entry) return
    const result = await deleteDiaryEntry(entry.id)
    if (result.error) {
      setError(result.error)
      return
    }
    onDeleted('Entry deleted')
  }

  return (
    <div className={cn('mx-auto w-full', focusMode ? 'max-w-[860px]' : 'max-w-[1000px]')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11.5px] font-medium text-muted transition-colors hover:border-lilac-300 hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Diary
          </button>
          <span className="hidden text-[10.5px] text-muted sm:inline">
            {isEditing ? 'Editing a saved page' : 'A new page'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFocusMode((value) => !value)}
            aria-pressed={focusMode}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition-colors',
              focusMode
                ? 'border-lilac-300 bg-lilac-50 text-lilac-800'
                : 'border-line bg-white text-muted hover:border-lilac-300 hover:text-ink',
            )}
          >
            {focusMode ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            Focus
          </button>
          <Button size="sm" onClick={handleSave} disabled={!canSave}>
            <Save className="h-3.5 w-3.5" />
            {isEditing ? 'Save changes' : 'Save entry'}
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'mt-3 rounded-[28px] border border-line bg-white shadow-soft transition-all duration-300',
          focusMode ? 'px-6 py-8 sm:px-12 sm:py-12' : 'px-5 py-6 sm:px-8 sm:py-8',
        )}
      >
        {focusMode ? (
          <p className="text-center text-[9.5px] font-semibold uppercase tracking-[0.2em] text-muted">
            {formatFullDate(date)}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start">
            <div>
              <label
                htmlFor="diary-date"
                className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted"
              >
                Date of the entry
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <input
                  id="diary-date"
                  type="date"
                  value={date}
                  max={todayISO()}
                  onChange={(event) => setDate(event.target.value || todayISO())}
                  className="h-9 rounded-xl border border-line bg-white px-2.5 text-[12px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
                />
                <span className="text-[10.5px] text-muted">{formatFullDate(date)}</span>
              </div>
            </div>

            <div>
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted">
                Mood
              </p>
              <div className="mt-1.5 flex items-center gap-1.5" role="group" aria-label="Mood for this entry">
                {MOOD_OPTIONS.map((option) => {
                  const active = mood === option.score
                  return (
                    <button
                      key={option.score}
                      type="button"
                      onClick={() => setMood(active ? undefined : option.score)}
                      aria-pressed={active}
                      aria-label={`${option.label}${active ? ', selected' : ''}`}
                      className={cn(
                        'grid h-8 w-8 place-items-center rounded-full border text-[10px] font-semibold transition-all',
                        active
                          ? 'scale-105 border-transparent text-ink shadow-soft'
                          : 'border-line bg-white text-muted hover:border-lilac-300',
                      )}
                      style={{ backgroundColor: active ? option.soft : undefined }}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: option.hex }}
                      />
                    </button>
                  )
                })}
                {mood ? (
                  <span className="ml-1 text-[10.5px] text-muted">{moodMeta(mood)?.label}</span>
                ) : null}
              </div>
            </div>
          </div>
        )}

        <label htmlFor="diary-title" className="sr-only">
          Entry title
        </label>
        <input
          id="diary-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Give this day a title…"
          maxLength={120}
          className={cn(
            'mt-6 w-full border-0 bg-transparent font-display tracking-[-0.01em] text-ink placeholder:text-muted/50 focus:outline-none',
            focusMode ? 'text-center text-[34px] sm:text-[42px]' : 'text-[30px] sm:text-[36px]',
          )}
        />

        <div className={cn('mt-1 h-px bg-line/80', focusMode && 'mx-auto w-24')} />

        {!focusMode ? (
          <div className="mt-4">
            <label
              htmlFor="diary-tags"
              className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted"
            >
              Tags <span className="font-normal normal-case tracking-normal">(optional)</span>
            </label>
            <input
              id="diary-tags"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="morning, gratitude, work"
              className="mt-1.5 h-9 w-full rounded-xl border border-line bg-white px-3 text-[12px] text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
            />
            {tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-lilac-50 px-2 py-0.5 text-[10px] font-medium text-lilac-800"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <label htmlFor="diary-body" className="sr-only">
          Entry body
        </label>
        <textarea
          id="diary-body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write freely. No one else can read this page…"
          rows={focusMode ? 18 : 14}
          className={cn(
            'mt-5 w-full resize-y border-0 bg-transparent text-ink placeholder:text-muted/50 focus:outline-none',
            focusMode
              ? 'text-[16px] leading-[2] sm:text-[17px]'
              : 'text-[14.5px] leading-[1.95]',
          )}
        />

        <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-muted">
          <span>
            {wordCount} {wordCount === 1 ? 'word' : 'words'}
          </span>
          <span className="inline-flex items-center gap-1">
            {source === 'cloud' ? <Cloud className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {source === 'cloud' ? 'Saved to your private account' : 'Stored in this browser only'}
          </span>
        </div>

        {error ? (
          <p className="mt-3 rounded-xl bg-blush-100 px-3 py-2 text-[11.5px] text-blush-700">
            {error}
          </p>
        ) : null}

        {confirmDelete ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-blush-500/30 bg-blush-100/60 px-3 py-2.5">
            <p className="mr-auto text-[11.5px] text-ink">Delete this entry permanently?</p>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        ) : null}

        {confirmDiscard ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-lilac-50/70 px-3 py-2.5">
            <p className="mr-auto text-[11.5px] text-ink">You have unsaved changes.</p>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDiscard(false)}>
              Keep editing
            </Button>
            <Button variant="outline" size="sm" onClick={onBack}>
              Discard
            </Button>
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[10.5px] leading-relaxed text-muted">
          {source === 'cloud'
            ? 'This page is saved to your Dayora account (protected by Row Level Security) so it can sync across your devices.'
            : 'Saving works in this browser now. Sign in to sync this diary to your private Dayora account across devices.'}
        </p>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          ) : null}
          <Button variant="outline" size="sm" onClick={handleSave} disabled={!canSave}>
            <Check className="h-3.5 w-3.5" />
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}
