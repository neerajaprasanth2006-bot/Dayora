import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/app/AppShell'
import { ScrollToTop } from './components/app/ScrollToTop'
import { BrandMark } from './components/brand/Brand'
import { AuthProvider } from './lib/auth'
import { DiaryProvider } from './lib/diary-store'
import { PreferencesProvider } from './lib/preferences'
import { PreviewProvider } from './lib/preview-store'
import Landing from './pages/Landing'
import { NotFound } from './pages/NotFound'

// The dashboard pulls in Recharts, so it is loaded on demand. The landing page
// stays in the initial bundle and opens instantly.
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Planner = lazy(() => import('./pages/Planner'))
const Calendar = lazy(() => import('./pages/Calendar'))
const Diary = lazy(() => import('./pages/Diary'))
const Habits = lazy(() => import('./pages/Habits'))
const Goals = lazy(() => import('./pages/Goals'))
const Mood = lazy(() => import('./pages/Mood'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Companion = lazy(() => import('./pages/Companion'))
const Settings = lazy(() => import('./pages/Settings'))

function PageFallback() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="flex flex-col items-center gap-3">
        <BrandMark className="h-9 w-9 animate-pulse" />
        <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted">
          Loading
        </p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PreferencesProvider>
          <PreviewProvider>
            <DiaryProvider>
              <ScrollToTop />
              <Suspense fallback={<PageFallback />}>
                <Routes>
                <Route path="/" element={<Landing />} />

                <Route path="/app" element={<AppShell />}>
                  <Route index element={<Dashboard />} />
                  <Route path="planner" element={<Planner />} />
                  <Route path="calendar" element={<Calendar />} />
                  <Route path="diary" element={<Diary />} />
                  <Route path="habits" element={<Habits />} />
                  <Route path="goals" element={<Goals />} />
                  <Route path="mood" element={<Mood />} />
                  <Route path="analytics" element={<Analytics />} />
                  <Route path="companion" element={<Companion />} />
                  <Route path="settings" element={<Settings />} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </DiaryProvider>
          </PreviewProvider>
        </PreferencesProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
