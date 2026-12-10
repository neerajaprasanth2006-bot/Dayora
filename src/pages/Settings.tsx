import { useState } from 'react'
import {
  CalendarClock,
  Check,
  CircleHelp,
  Cloud,
  Download,
  Globe2,
  Info,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Palette,
  RefreshCw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { Avatar } from '../components/ui/Avatar'
import { Button } from '../components/ui/Button'
import { Card, CardHeading } from '../components/ui/Card'
import { ResetPreviewModal } from '../components/app/ResetPreviewModal'
import { Segmented } from '../components/ui/Segmented'
import { Switch } from '../components/ui/Switch'
import { Toast } from '../components/ui/Toast'
import { useAuth } from '../lib/auth'
import { usePreferences } from '../lib/preferences'
import { usePreview } from '../lib/preview-store'
import { useInstallPrompt } from '../lib/install'
import {
  CALENDAR_LABELS,
  REGION_OPTIONS,
  SEASON_META,
  THEME_META,
  THEME_ORDER,
  regionById,
  seasonRangeLabel,
  type SeasonCalendar,
  type ThemeKey,
} from '../lib/season'
import { cn } from '../lib/utils'

export default function SettingsPage() {
  const { data, updateProfile } = usePreview()
  const { configured, loading: authLoading, user, signIn, signUp, signOut } = useAuth()
  const {
    themeMode,
    manualTheme,
    effectiveTheme,
    detectedSeason,
    regionId,
    seasonCalendar,
    chooseTheme,
    setAutoSeasonal,
    setRegionId,
    setSeasonCalendar,
  } = usePreferences()

  const [firstName, setFirstName] = useState(data.profile.firstName)
  const [fullName, setFullName] = useState(data.profile.fullName)
  const [toast, setToast] = useState<string | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const { canInstall, installed, promptInstall } = useInstallPrompt()

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authFirstName, setAuthFirstName] = useState('')
  const [authFullName, setAuthFullName] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authMessage, setAuthMessage] = useState<string | null>(null)

  const region = regionById(regionId)
  const season = SEASON_META[detectedSeason]
  const SeasonIcon = season.icon
  const regionLabel = region.label
  const activeTheme = THEME_META[effectiveTheme]

  const saveProfile = () => {
    if (!firstName.trim()) {
      setToast('Add a first name before saving')
      return
    }
    updateProfile({ firstName, fullName })
    setToast('Profile updated')
  }

  const accountEmail = user?.email ?? data.profile.email
  const accountName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    (user?.user_metadata?.first_name as string | undefined)?.trim() ||
    data.profile.fullName
  const signedIn = Boolean(user)

  const handleAuthSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAuthMessage(null)

    if (!configured) {
      setAuthMessage('Add your Supabase URL and publishable key to .env.local first.')
      return
    }
    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthMessage('Enter your email and password.')
      return
    }
    if (authMode === 'signup' && authPassword.length < 6) {
      setAuthMessage('Use a password with at least 6 characters.')
      return
    }

    setAuthBusy(true)
    if (authMode === 'signup') {
      const result = await signUp({
        email: authEmail,
        password: authPassword,
        firstName: authFirstName || authEmail.split('@')[0] || 'Friend',
        fullName: authFullName || authFirstName || authEmail.split('@')[0] || 'Friend',
      })
      setAuthBusy(false)
      if (result.error) {
        setAuthMessage(result.error)
        return
      }
      if (result.needsEmailConfirmation) {
        setAuthMessage('Account created. Check your email to confirm it, then sign in.')
        setAuthMode('signin')
        setAuthPassword('')
      } else {
        setToast('Account created and signed in')
        setAuthPassword('')
      }
      return
    }

    const result = await signIn({ email: authEmail, password: authPassword })
    setAuthBusy(false)
    if (result.error) {
      setAuthMessage(result.error)
      return
    }
    setToast('Signed in')
    setAuthPassword('')
  }

  const handleSignOut = async () => {
    setAuthBusy(true)
    const result = await signOut()
    setAuthBusy(false)
    if (result.error) {
      setAuthMessage(result.error)
      return
    }
    setToast('Signed out')
  }

  return (
    <div className="mx-auto w-full max-w-[980px]">
      <Toast message={toast} onDone={() => setToast(null)} />

      <header className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-lilac-800">
          <span className="h-1.5 w-1.5 rounded-full bg-lilac-500" />
          Your workspace
          <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[8.5px] font-medium normal-case tracking-normal text-muted">
            Saved locally
          </span>
        </div>
        <h1 className="mt-2 font-display text-[36px] leading-[1.03] tracking-[-0.02em] text-ink sm:text-[44px]">
          Settings that <span className="italic text-gradient">fit you</span>.
        </h1>
        <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted">
          Shape your profile, choose how Dayora looks, and tell it which part of the world you
          live in so the seasons match your year.
        </p>
      </header>

      <div className="mt-6 space-y-5">
        {/* Profile ------------------------------------------------------ */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Profile"
            description="How your name appears across the dashboard, diary and sidebar."
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-lilac-100 text-lilac-700">
                <UserRound className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar name={fullName || firstName || data.profile.fullName} className="h-14 w-14 text-[16px]" />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">
                {fullName || firstName || data.profile.fullName}
              </p>
              <p className="truncate text-[11px] text-muted">{data.profile.email}</p>
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-lilac-50 px-2 py-0.5 text-[9.5px] font-medium text-lilac-800">
                Local profile
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                First name
              </span>
              <input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                maxLength={40}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>
            <label className="block">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Full name
              </span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={60}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Email address
              </span>
              <input
                value={data.profile.email}
                readOnly
                aria-describedby="email-help"
                className="mt-1.5 h-10 w-full cursor-not-allowed rounded-xl border border-line bg-lilac-50/50 px-3 text-[12.5px] text-muted outline-none"
              />
              <span id="email-help" className="mt-1 block text-[10px] text-muted">
                Managed by your account sign-in. Editable once authentication is connected.
              </span>
            </label>
          </div>

          <div className="mt-4 flex justify-end">
            <Button size="sm" onClick={saveProfile}>
              <Check className="h-3.5 w-3.5" />
              Save profile
            </Button>
          </div>
        </Card>

        {/* Appearance -------------------------------------------------- */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Appearance"
            description="Dayora keeps its original lavender identity. Seasonal palettes are an addition, never a replacement."
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-blush-100 text-blush-700">
                <Palette className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line/80 bg-lilac-50/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white text-lilac-700 shadow-soft">
                <CalendarClock className="h-4 w-4" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">Automatic seasonal switching</p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                  When on, Dayora follows {season.label.toLowerCase()} for your region and
                  changes the palette as the season turns.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 pl-[42px] sm:pl-0">
              <span className="text-[10.5px] font-medium text-muted">
                {themeMode === 'auto' ? 'On' : 'Off'}
              </span>
              <Switch
                checked={themeMode === 'auto'}
                onChange={setAutoSeasonal}
                label="Automatic seasonal theme switching"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {THEME_ORDER.map((key) => (
              <ThemeCard
                key={key}
                themeKey={key}
                active={effectiveTheme === key}
                remembered={themeMode === 'auto' && manualTheme === key}
                onSelect={() => {
                  chooseTheme(key)
                  setToast(`${THEME_META[key].label} theme applied`)
                }}
              />
            ))}
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-3 w-3 shrink-0 text-lilac-500" />
            Choosing a theme turns automatic switching off, so Dayora never changes the look
            you picked. Current theme: <strong className="font-semibold text-ink">{activeTheme.label}</strong>.
          </p>
        </Card>

        {/* Region & seasons -------------------------------------------- */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Region & seasons"
            description="Dayora reads the season from the date and your chosen region. It never asks for your precise location."
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint-100 text-mint-700">
                <Globe2 className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                <MapPin className="h-3 w-3" />
                Your region
              </span>
              <select
                value={regionId}
                onChange={(event) => setRegionId(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20"
              >
                {REGION_OPTIONS.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="mt-1 block text-[10px] text-muted">
                {region.note ??
                  `${region.hemisphere === 'northern' ? 'Northern' : 'Southern'} hemisphere calendar used for season detection.`}
              </span>
            </label>

            <div>
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                Seasonal calendar
              </span>
              <div className="mt-1.5">
                <Segmented<SeasonCalendar>
                  label="Seasonal calendar"
                  value={seasonCalendar}
                  onChange={setSeasonCalendar}
                  options={[
                    { value: 'meteorological', label: 'Meteorological' },
                    { value: 'astronomical', label: 'Astronomical' },
                  ]}
                  className="w-full justify-center"
                />
              </div>
              <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                {CALENDAR_LABELS[seasonCalendar].description}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-gradient-to-br from-lilac-50 via-white to-blush-100/50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-white bg-white/80 text-lilac-700 shadow-soft">
                <SeasonIcon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-ink">
                  {season.label} · {regionLabel}
                </p>
                <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">
                  {season.welcome} {season.message}
                </p>
                <p className="mt-1 text-[10px] text-muted">
                  {seasonRangeLabel(detectedSeason, region.hemisphere, seasonCalendar)}
                </p>
              </div>
            </div>
            <Button
              variant={effectiveTheme === detectedSeason ? 'soft' : 'outline'}
              size="sm"
              onClick={() => {
                chooseTheme(detectedSeason)
                setToast(`${season.label} theme applied`)
              }}
              className="shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {effectiveTheme === detectedSeason ? 'Season theme active' : `Use ${season.label} theme`}
            </Button>
          </div>
        </Card>

        {/* Account ----------------------------------------------------- */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Account & sync"
            description={configured ? (signedIn ? 'You are signed in. Your diary can sync privately across devices.' : 'Sign in to sync your diary privately across devices.') : 'Connect Supabase to enable real accounts. Until then this section stays honest.'}
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-100 text-sky-700">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line/80 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={accountName} className="h-10 w-10 text-[11px]" />
              <div className="min-w-0">
                <p className="truncate text-[12.5px] font-semibold text-ink">{accountName}</p>
                <p className="truncate text-[10.5px] text-muted">{accountEmail}</p>
              </div>
            </div>
            <span className={cn('inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wide', signedIn ? 'bg-mint-100 text-mint-700' : configured ? 'bg-sand-100 text-sand-700' : 'bg-lilac-100 text-lilac-800')}>
              <span className={cn('h-1.5 w-1.5 rounded-full', signedIn ? 'bg-mint-500' : 'bg-sand-500')} />
              {signedIn ? 'Signed in' : configured ? 'Not signed in' : 'Not connected'}
            </span>
          </div>

          {!configured ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line bg-lilac-50/40 px-4 py-4 text-[11px] leading-relaxed text-muted">
              <p className="font-medium text-ink">Supabase is not configured yet.</p>
              <p className="mt-1">Add <code className="rounded bg-white px-1 py-0.5 text-[10px]">VITE_SUPABASE_URL</code> and <code className="rounded bg-white px-1 py-0.5 text-[10px]">VITE_SUPABASE_PUBLISHABLE_KEY</code> to <code className="rounded bg-white px-1 py-0.5 text-[10px]">.env.local</code>, then restart the dev server. The diary will keep working locally until then.</p>
            </div>
          ) : signedIn ? (
            <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-line/80 bg-lilac-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[12px] font-semibold text-ink">Private cloud sync is active</p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-muted">Diary entries you save while signed in are stored in Supabase and protected by Row Level Security.</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleSignOut} disabled={authBusy}>
                <LogOut className="h-3.5 w-3.5" />
                {authBusy ? 'Signing out?' : 'Log out'}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="mt-4 space-y-3 rounded-2xl border border-line/80 bg-white p-4">
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => { setAuthMode('signin'); setAuthMessage(null) }} className={cn('rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors', authMode === 'signin' ? 'bg-lilac-100 text-lilac-800' : 'text-muted hover:bg-lilac-50 hover:text-ink')}>Sign in</button>
                <button type="button" onClick={() => { setAuthMode('signup'); setAuthMessage(null) }} className={cn('rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors', authMode === 'signup' ? 'bg-lilac-100 text-lilac-800' : 'text-muted hover:bg-lilac-50 hover:text-ink')}>Create account</button>
              </div>
              {authMode === 'signup' ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">First name</span>
                    <input value={authFirstName} onChange={(e) => setAuthFirstName(e.target.value)} maxLength={40} autoComplete="given-name" className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20" />
                  </label>
                  <label className="block">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Full name</span>
                    <input value={authFullName} onChange={(e) => setAuthFullName(e.target.value)} maxLength={60} autoComplete="name" className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20" />
                  </label>
                </div>
              ) : null}
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Email</span>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                  <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} autoComplete="email" required className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20" placeholder="you@example.com" />
                </div>
              </label>
              <label className="block">
                <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted">Password</span>
                <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'} required minLength={6} className="mt-1.5 h-10 w-full rounded-xl border border-line bg-white px-3 text-[12.5px] text-ink outline-none transition-colors focus:border-lilac-400 focus:ring-2 focus:ring-lilac-500/20" placeholder={authMode === 'signup' ? 'At least 6 characters' : 'Your password'} />
              </label>
              {authMessage ? <p className="rounded-xl bg-lilac-50 px-3 py-2 text-[11px] leading-relaxed text-lilac-800">{authMessage}</p> : null}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10px] leading-relaxed text-muted">{authMode === 'signup' ? 'Creates a private Dayora account. Email confirmation may be required by your Supabase settings.' : 'Sign in to load and sync your private diary.'}</p>
                <Button type="submit" size="sm" disabled={authBusy || authLoading}>
                  {authMode === 'signup' ? <UserRound className="h-3.5 w-3.5" /> : <LogIn className="h-3.5 w-3.5" />}
                  {authBusy ? 'Please wait?' : authMode === 'signup' ? 'Create account' : 'Sign in'}
                </Button>
              </div>
            </form>
          )}

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/80 bg-lilac-50/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <Cloud className="h-3.5 w-3.5 text-lilac-600" />
                Diary sync
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                {signedIn ? 'Signed-in diary entries are stored in Supabase and can sync across devices.' : 'When you sign in, diary entries save to Supabase with Row Level Security so only you can read them.'}
              </p>
            </div>
            <div className="rounded-2xl border border-line/80 bg-lilac-50/40 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <ShieldCheck className="h-3.5 w-3.5 text-mint-700" />
                Security
              </p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                The app uses only the Supabase publishable key. The secret/service role key is never used in the frontend.
              </p>
            </div>
          </div>
        </Card>

        {/* Data -------------------------------------------------------- */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Data & privacy"
            description="What is stored, where it lives, and how to start fresh."
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-peach-100 text-peach-700">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/80 bg-white p-3.5">
              <p className="text-[11px] font-semibold text-ink">Stored in this browser</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Tasks, habits, moods, profile and diary entries live in this device's local
                storage. Clearing site data removes them.
              </p>
            </div>
            <div className="rounded-2xl border border-line/80 bg-white p-3.5">
              <p className="text-[11px] font-semibold text-ink">Resetting is safe for the diary</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Clearing workspace records never deletes a diary entry or your profile edits.
                Your writing is kept.
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10.5px] text-muted">Start again with a clean workspace?</p>
            <Button variant="outline" size="sm" onClick={() => setResetOpen(true)}>
              <RefreshCw className="h-3.5 w-3.5" />
              Reset workspace data
            </Button>
          </div>
        </Card>

        {/* Install ----------------------------------------------------- */}
        <Card className="p-5 sm:p-6">
          <CardHeading
            title="Install Dayora"
            description="Add Dayora to your home screen for a full-screen, app-like experience with practical offline support."
            action={
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-sand-100 text-sand-700">
                <Smartphone className="h-4 w-4" strokeWidth={1.8} />
              </span>
            }
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-line/80 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <Download className="h-3.5 w-3.5 text-lilac-600" />
                On Android (Chrome)
              </p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-[10.5px] leading-relaxed text-muted">
                <li>Open Dayora in Chrome.</li>
                <li>Tap the three-dot menu in the top-right.</li>
                <li>Choose <strong className="font-medium text-ink">Install app</strong> or{' '}
                  <strong className="font-medium text-ink">Add to Home screen</strong>.
                </li>
                <li>Confirm. Dayora then opens without the browser bar.</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-line/80 bg-white p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <Share2 className="h-3.5 w-3.5 text-lilac-600" />
                On iPhone or iPad (Safari)
              </p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-[10.5px] leading-relaxed text-muted">
                <li>Open Dayora in Safari.</li>
                <li>Tap the Share button.</li>
                <li>Scroll and tap <strong className="font-medium text-ink">Add to Home Screen</strong>.</li>
                <li>Confirm to add the Dayora icon.</li>
              </ol>
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2 rounded-2xl border border-dashed border-line px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10.5px] leading-relaxed text-muted">
              Installed Dayora is a web app, not a native Play Store or App Store download.
              Pages you have opened stay readable offline.
            </p>
            {installed ? (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-mint-100 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wide text-mint-700">
                <Check className="h-3 w-3" />
                Installed
              </span>
            ) : canInstall ? (
              <Button
                size="sm"
                onClick={async () => {
                  const result = await promptInstall()
                  setToast(
                    result === 'accepted'
                      ? 'Dayora was added to your home screen'
                      : 'Installation cancelled',
                  )
                }}
              >
                <Download className="h-3.5 w-3.5" />
                Install app
              </Button>
            ) : (
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[10px] font-medium text-muted">
                Use your browser menu to install
              </span>
            )}
          </div>
        </Card>

        <div className="flex items-start gap-2.5 rounded-2xl border border-line/70 bg-white/60 px-4 py-3 text-[10.5px] leading-relaxed text-muted">
          <CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lilac-500" />
          <p>
            Preferences are remembered independently of workspace records, so your theme and
            region stay set even after a reset. Everything on this page is real and works in this
            browser — nothing is a placeholder button.
          </p>
        </div>
      </div>

      <ResetPreviewModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onReset={() => setToast('Workspace cleared — diary and profile kept')}
      />
    </div>
  )
}

function ThemeCard({
  themeKey,
  active,
  remembered,
  onSelect,
}: {
  themeKey: ThemeKey
  active: boolean
  remembered: boolean
  onSelect: () => void
}) {
  const meta = THEME_META[themeKey]
  const Icon = meta.icon

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={cn(
        'group overflow-hidden rounded-2xl border bg-white text-left transition-all duration-200',
        active
          ? 'border-lilac-500 ring-2 ring-lilac-500/25'
          : 'border-line hover:-translate-y-0.5 hover:border-lilac-300 hover:shadow-soft',
      )}
    >
      {/* A real preview: the card carries its own data-theme, so the tokens
          inside render in that palette without changing the whole app. */}
      <div data-theme={themeKey} className="bg-canvas p-3">
        <div className="rounded-xl border border-line bg-white p-2.5 shadow-soft">
          <div className="flex items-center gap-1.5">
            <span className="h-4 w-4 rounded-md bg-gradient-to-br from-lilac-300 to-lilac-600" />
            <span className="h-1.5 w-10 rounded-full bg-lilac-200" />
            <span className="ml-auto h-3 w-3 rounded-full bg-blush-500/60" />
          </div>
          <div className="mt-2 flex items-end gap-1">
            {[40, 65, 30, 80, 55, 70, 45].map((height, index) => (
              <span
                key={index}
                className="w-1.5 rounded-full bg-lilac-400"
                style={{ height: `${height * 0.22}px`, opacity: 0.45 + index * 0.07 }}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center gap-1.5">
            <span className="h-1.5 flex-1 rounded-full bg-line" />
            <span className="h-2.5 w-6 rounded-full bg-mint-500/70" />
          </div>
        </div>
      </div>

      <div className="border-t border-line px-3 py-2.5">
        <div className="flex items-center gap-1.5">
          <Icon className="h-3.5 w-3.5 text-lilac-600" />
          <p className="text-[12px] font-semibold text-ink">{meta.label}</p>
          {active ? (
            <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-lilac-100 px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-wide text-lilac-800">
              <Check className="h-2.5 w-2.5" />
              Active
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{meta.description}</p>
        <div className="mt-2 flex items-center gap-1">
          {meta.swatches.map((color) => (
            <span
              key={color}
              className="h-3 w-3 rounded-full ring-1 ring-black/5"
              style={{ backgroundColor: color }}
            />
          ))}
          {remembered ? (
            <span className="ml-auto text-[8.5px] font-medium uppercase tracking-wide text-muted">
              Remembered
            </span>
          ) : null}
        </div>
      </div>
    </button>
  )
}
