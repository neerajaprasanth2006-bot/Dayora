import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../../lib/preferences'
import { regionById } from '../../../lib/season'
import { Button } from '../../ui/Button'
import { SeasonalDecor } from '../../theme/SeasonalDecor'

export function SeasonBanner() {
  const {
    detectedSeason,
    seasonMeta,
    themeMode,
    suggestedSeasonTheme,
    chooseTheme,
    regionId,
    seasonCalendar,
  } = usePreferences()

  const Icon = seasonMeta.icon
  const region = regionById(regionId)
  const regionLabel =
    region.hemisphere === 'northern' ? 'Northern hemisphere' : 'Southern hemisphere'
  const calendarLabel =
    seasonCalendar === 'meteorological' ? 'Meteorological calendar' : 'Astronomical calendar'

  return (
    <section className="relative mt-5 overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-lilac-50 via-white to-blush-100/60 p-5 shadow-soft sm:p-6">
      <SeasonalDecor season={detectedSeason} className="opacity-70" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-white/80 bg-white/75 text-lilac-700 shadow-soft backdrop-blur">
            <Icon className="h-5 w-5" strokeWidth={1.7} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-lilac-800">
                {seasonMeta.label} · {regionLabel}
              </p>
              <span className="rounded-full border border-white/80 bg-white/65 px-2 py-0.5 text-[8.5px] font-medium text-muted">
                {calendarLabel}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-[25px] leading-[1.1] tracking-[-0.01em] text-ink sm:text-[29px]">
              {seasonMeta.welcome}{' '}
              <span className="italic text-gradient">{seasonMeta.message}</span>
            </h2>
            <p className="mt-1.5 max-w-xl text-[11px] leading-relaxed text-muted">
              {themeMode === 'auto'
                ? 'Automatic seasonal switching is on, so Dayora follows this season for you.'
                : suggestedSeasonTheme
                  ? seasonMeta.prompt
                  : `Your ${seasonMeta.label.toLowerCase()} palette is already active. You can change this any time in Settings.`}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 pl-[58px] lg:pl-0">
          {suggestedSeasonTheme ? (
            <Button size="sm" onClick={() => chooseTheme(detectedSeason)}>
              <Sparkles className="h-3.5 w-3.5" />
              Use {seasonMeta.label} theme
            </Button>
          ) : null}
          <Link
            to="/app/settings"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 text-[11.5px] font-medium text-ink backdrop-blur transition-colors hover:border-lilac-300 hover:bg-white"
          >
            Theme settings
            <ArrowRight className="h-3.5 w-3.5 text-muted" />
          </Link>
        </div>
      </div>
    </section>
  )
}
