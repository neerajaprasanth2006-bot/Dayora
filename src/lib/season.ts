import {
  Flower2,
  Leaf,
  Snowflake,
  Sparkles,
  Sun,
  type LucideIcon,
} from 'lucide-react'

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter'
export type ThemeKey = 'dayora' | SeasonKey
export type Hemisphere = 'northern' | 'southern'
export type SeasonCalendar = 'meteorological' | 'astronomical'

export type SeasonMeta = {
  key: SeasonKey
  label: string
  welcome: string
  message: string
  description: string
  icon: LucideIcon
  themeColor: string
  swatches: [string, string, string, string]
  prompt: string
}

export const SEASON_ORDER: SeasonKey[] = ['spring', 'summer', 'autumn', 'winter']

export const SEASON_META: Record<SeasonKey, SeasonMeta> = {
  spring: {
    key: 'spring',
    label: 'Spring',
    welcome: 'Spring is here!',
    message: 'A beautiful time for fresh beginnings.',
    description:
      'Blush pink, lavender and soft green. Fresh, open and quietly optimistic.',
    icon: Flower2,
    themeColor: '#f7faf6',
    swatches: ['#fde9f1', '#e28bb2', '#a78bfa', '#e4f5e5'],
    prompt: 'The Spring theme brings blush, lavender and soft green into your workspace.',
  },
  summer: {
    key: 'summer',
    label: 'Summer',
    welcome: 'Hello, Summer!',
    message: 'Let your goals shine.',
    description:
      'Peach, pastel yellow, warm pink and soft orange. Bright, generous and full of light.',
    icon: Sun,
    themeColor: '#fffaf2',
    swatches: ['#ffeeda', '#ef8b5f', '#f2c75f', '#ee86a6'],
    prompt: 'The Summer theme warms Dayora with peach, sun-yellow and soft coral.',
  },
  autumn: {
    key: 'autumn',
    label: 'Autumn',
    welcome: 'Autumn is here.',
    message: 'Take time to reflect and grow.',
    description:
      'Dusty rose, mauve, burgundy and terracotta. Warm, grounded and quietly reflective.',
    icon: Leaf,
    themeColor: '#fbf6f1',
    swatches: ['#f7e5e3', '#c87b74', '#8f4560', '#c87a45'],
    prompt: 'The Autumn theme brings dusty rose, terracotta and mauve into your space.',
  },
  winter: {
    key: 'winter',
    label: 'Winter',
    welcome: 'Winter has arrived.',
    message: 'Slow down and make space for yourself.',
    description:
      'Icy blue, lavender, silver and white. Calm, still and generously spacious.',
    icon: Snowflake,
    themeColor: '#f6f9fd',
    swatches: ['#e5f3fb', '#7393da', '#b4a5e6', '#eef1f5'],
    prompt: 'The Winter theme cools Dayora with icy blue, lavender and silver.',
  },
}

export type ThemeMeta = {
  key: ThemeKey
  label: string
  description: string
  icon: LucideIcon
  themeColor: string
  swatches: [string, string, string, string]
  season?: SeasonKey
}

export const THEME_META: Record<ThemeKey, ThemeMeta> = {
  dayora: {
    key: 'dayora',
    label: 'Dayora',
    description: 'The original lavender and soft pink identity.',
    icon: Sparkles,
    themeColor: '#f7f5fb',
    swatches: ['#f7f5fb', '#cbbafd', '#7f5ce8', '#e9a3c3'],
  },
  spring: {
    key: 'spring',
    label: 'Spring',
    description: 'Blush pink, lavender and fresh green.',
    icon: SEASON_META.spring.icon,
    themeColor: SEASON_META.spring.themeColor,
    swatches: SEASON_META.spring.swatches,
    season: 'spring',
  },
  summer: {
    key: 'summer',
    label: 'Summer',
    description: 'Peach, sun-yellow, warm pink and coral.',
    icon: SEASON_META.summer.icon,
    themeColor: SEASON_META.summer.themeColor,
    swatches: SEASON_META.summer.swatches,
    season: 'summer',
  },
  autumn: {
    key: 'autumn',
    label: 'Autumn',
    description: 'Dusty rose, mauve, burgundy and terracotta.',
    icon: SEASON_META.autumn.icon,
    themeColor: SEASON_META.autumn.themeColor,
    swatches: SEASON_META.autumn.swatches,
    season: 'autumn',
  },
  winter: {
    key: 'winter',
    label: 'Winter',
    description: 'Icy blue, lavender, silver and white.',
    icon: SEASON_META.winter.icon,
    themeColor: SEASON_META.winter.themeColor,
    swatches: SEASON_META.winter.swatches,
    season: 'winter',
  },
}

export const THEME_ORDER: ThemeKey[] = ['dayora', 'spring', 'summer', 'autumn', 'winter']

export type RegionOption = {
  id: string
  label: string
  hemisphere: Hemisphere
  note?: string
}

/**
 * Region choices only, never device location. Each region simply tells Dayora
 * which half of the world to use when reading the season from the date.
 */
export const REGION_OPTIONS: RegionOption[] = [
  {
    id: 'northern-hemisphere',
    label: 'Northern hemisphere',
    hemisphere: 'northern',
    note: 'A simple default if you would rather not pick a country.',
  },
  { id: 'united-kingdom', label: 'United Kingdom & Ireland', hemisphere: 'northern' },
  { id: 'europe', label: 'Europe', hemisphere: 'northern' },
  { id: 'north-america', label: 'North America', hemisphere: 'northern' },
  { id: 'india', label: 'India & South Asia', hemisphere: 'northern' },
  { id: 'east-asia', label: 'Japan, Korea & East Asia', hemisphere: 'northern' },
  {
    id: 'southern-hemisphere',
    label: 'Southern hemisphere',
    hemisphere: 'southern',
    note: 'A simple default for the southern half of the world.',
  },
  { id: 'australia', label: 'Australia & New Zealand', hemisphere: 'southern' },
  { id: 'southern-africa', label: 'Southern Africa', hemisphere: 'southern' },
  { id: 'south-america', label: 'South America', hemisphere: 'southern' },
]

export const DEFAULT_REGION_ID = 'northern-hemisphere'

export function regionById(id: string): RegionOption {
  return (
    REGION_OPTIONS.find((region) => region.id === id) ??
    REGION_OPTIONS.find((region) => region.id === DEFAULT_REGION_ID)!
  )
}

const OPPOSITE: Record<SeasonKey, SeasonKey> = {
  spring: 'autumn',
  summer: 'winter',
  autumn: 'spring',
  winter: 'summer',
}

/** Reads a season from the calendar date, hemisphere and chosen calendar. */
export function detectSeason(
  date: Date,
  hemisphere: Hemisphere,
  calendar: SeasonCalendar,
): SeasonKey {
  let northern: SeasonKey

  if (calendar === 'meteorological') {
    const month = date.getMonth()
    northern =
      month === 11 || month <= 1
        ? 'winter'
        : month <= 4
          ? 'spring'
          : month <= 7
            ? 'summer'
            : 'autumn'
  } else {
    const monthDay = (date.getMonth() + 1) * 100 + date.getDate()
    northern =
      monthDay >= 1221 || monthDay < 320
        ? 'winter'
        : monthDay < 621
          ? 'spring'
          : monthDay < 922
            ? 'summer'
            : 'autumn'
  }

  return hemisphere === 'southern' ? OPPOSITE[northern] : northern
}

const METEOROLOGICAL_RANGES: Record<Hemisphere, Record<SeasonKey, string>> = {
  northern: {
    spring: 'March – May',
    summer: 'June – August',
    autumn: 'September – November',
    winter: 'December – February',
  },
  southern: {
    spring: 'September – November',
    summer: 'December – February',
    autumn: 'March – May',
    winter: 'June – August',
  },
}

const ASTRONOMICAL_RANGES: Record<Hemisphere, Record<SeasonKey, string>> = {
  northern: {
    spring: '20 March – 20 June',
    summer: '21 June – 21 September',
    autumn: '22 September – 20 December',
    winter: '21 December – 19 March',
  },
  southern: {
    spring: '22 September – 20 December',
    summer: '21 December – 19 March',
    autumn: '20 March – 20 June',
    winter: '21 June – 21 September',
  },
}

export function seasonRangeLabel(
  season: SeasonKey,
  hemisphere: Hemisphere,
  calendar: SeasonCalendar,
): string {
  const ranges = calendar === 'meteorological' ? METEOROLOGICAL_RANGES : ASTRONOMICAL_RANGES
  return ranges[hemisphere][season]
}

export const CALENDAR_LABELS: Record<SeasonCalendar, { label: string; description: string }> = {
  meteorological: {
    label: 'Meteorological',
    description: 'Seasons follow whole months: spring begins on 1 March in the north.',
  },
  astronomical: {
    label: 'Astronomical',
    description: 'Seasons follow the solstices and equinoxes, around the 20th–22nd.',
  },
}
