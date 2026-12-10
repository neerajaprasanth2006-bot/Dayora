import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  detectSeason,
  regionById,
  SEASON_META,
  THEME_META,
  type SeasonCalendar,
  type SeasonKey,
  type ThemeKey,
} from './season'

const STORAGE_KEY = 'dayora:preferences:v1'

type ThemeMode = 'auto' | 'manual'

type Preferences = {
  version: number
  themeMode: ThemeMode
  manualTheme: ThemeKey
  regionId: string
  seasonCalendar: SeasonCalendar
}

const DEFAULT_PREFERENCES: Preferences = {
  version: 1,
  themeMode: 'manual',
  manualTheme: 'dayora',
  regionId: 'northern-hemisphere',
  seasonCalendar: 'meteorological',
}

const VALID_THEMES: ThemeKey[] = ['dayora', 'spring', 'summer', 'autumn', 'winter']

function loadPreferences(): Preferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PREFERENCES
    const parsed = JSON.parse(raw) as Partial<Preferences>
    return {
      version: 1,
      themeMode: parsed.themeMode === 'auto' ? 'auto' : 'manual',
      manualTheme:
        parsed.manualTheme && VALID_THEMES.includes(parsed.manualTheme)
          ? parsed.manualTheme
          : 'dayora',
      regionId:
        typeof parsed.regionId === 'string' ? parsed.regionId : DEFAULT_PREFERENCES.regionId,
      seasonCalendar:
        parsed.seasonCalendar === 'astronomical' ? 'astronomical' : 'meteorological',
    }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

type PreferencesContextValue = {
  themeMode: ThemeMode
  manualTheme: ThemeKey
  effectiveTheme: ThemeKey
  regionId: string
  seasonCalendar: SeasonCalendar
  detectedSeason: SeasonKey
  seasonMeta: (typeof SEASON_META)[SeasonKey]
  themeMeta: (typeof THEME_META)[ThemeKey]
  suggestedSeasonTheme: boolean
  chooseTheme: (theme: ThemeKey) => void
  setAutoSeasonal: (enabled: boolean) => void
  setRegionId: (regionId: string) => void
  setSeasonCalendar: (calendar: SeasonCalendar) => void
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(loadPreferences)

  const region = regionById(preferences.regionId)
  const hemisphere = region.hemisphere
  const detectedSeason = detectSeason(new Date(), hemisphere, preferences.seasonCalendar)
  const effectiveTheme: ThemeKey =
    preferences.themeMode === 'auto' ? detectedSeason : preferences.manualTheme

  // Persist preferences independently from preview records, so a dashboard
  // reset never changes the chosen theme, region or calendar.
  useLayoutEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences))
    } catch {
      // Storage can be unavailable; the current session still remembers.
    }
  }, [preferences])

  // Apply the palette before paint so switching themes never flashes white.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = effectiveTheme
    const themeColor = THEME_META[effectiveTheme].themeColor
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => meta.setAttribute('content', themeColor))
  }, [effectiveTheme])

  const chooseTheme = useCallback((theme: ThemeKey) => {
    setPreferences((previous) => ({
      ...previous,
      themeMode: 'manual',
      manualTheme: theme,
    }))
  }, [])

  const setAutoSeasonal = useCallback(
    (enabled: boolean) => {
      setPreferences((previous) => ({
        ...previous,
        themeMode: enabled ? 'auto' : 'manual',
        // Turning automatic switching off should keep the look you are
        // already seeing, rather than jumping back to an old choice.
        manualTheme: enabled
          ? previous.manualTheme
          : previous.themeMode === 'auto'
            ? detectedSeason
            : previous.manualTheme,
      }))
    },
    [detectedSeason],
  )

  const setRegionId = useCallback((regionId: string) => {
    setPreferences((previous) => ({ ...previous, regionId }))
  }, [])

  const setSeasonCalendar = useCallback((seasonCalendar: SeasonCalendar) => {
    setPreferences((previous) => ({ ...previous, seasonCalendar }))
  }, [])

  const value = useMemo<PreferencesContextValue>(
    () => ({
      themeMode: preferences.themeMode,
      manualTheme: preferences.manualTheme,
      effectiveTheme,
      regionId: preferences.regionId,
      seasonCalendar: preferences.seasonCalendar,
      detectedSeason,
      seasonMeta: SEASON_META[detectedSeason],
      themeMeta: THEME_META[effectiveTheme],
      suggestedSeasonTheme:
        preferences.themeMode === 'manual' && preferences.manualTheme !== detectedSeason,
      chooseTheme,
      setAutoSeasonal,
      setRegionId,
      setSeasonCalendar,
    }),
    [
      preferences.themeMode,
      preferences.manualTheme,
      preferences.regionId,
      preferences.seasonCalendar,
      effectiveTheme,
      detectedSeason,
      chooseTheme,
      setAutoSeasonal,
      setRegionId,
      setSeasonCalendar,
    ],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences(): PreferencesContextValue {
  const context = useContext(PreferencesContext)
  if (!context) {
    throw new Error('usePreferences must be used inside <PreferencesProvider>.')
  }
  return context
}
