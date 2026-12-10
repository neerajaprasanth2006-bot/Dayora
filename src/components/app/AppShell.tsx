import { Suspense, useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { BookOpen, Flame, LayoutDashboard, ListChecks, Menu, X } from 'lucide-react'
import { cn } from '../../lib/utils'
import { SidebarContent } from './Sidebar'
import { Topbar } from './Topbar'

const TABS = [
  { label: 'Today', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'Planner', to: '/app/planner', icon: ListChecks },
  { label: 'Diary', to: '/app/diary', icon: BookOpen },
  { label: 'Habits', to: '/app/habits', icon: Flame },
]

export function AppShell() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  return (
    <div className="relative min-h-dvh bg-canvas">
      <a
        href="#dayora-main"
        className="sr-only z-[100] rounded-full bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 right-[-10%] h-[460px] w-[460px] rounded-full bg-lilac-200/35 blur-3xl" />
        <div className="absolute bottom-0 left-[15%] h-[340px] w-[340px] rounded-full bg-blush-100/50 blur-3xl" />
      </div>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] border-r border-line/70 bg-white/70 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
          <div
            className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute inset-y-0 left-0 w-[288px] animate-slide-in-left border-r border-line bg-white shadow-lift"
          >
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-5 grid h-9 w-9 place-items-center rounded-full text-muted transition-colors hover:bg-lilac-50 hover:text-ink"
            >
              <X className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      ) : null}

      <div className="relative lg:pl-[272px]">
        <Topbar onOpenMenu={() => setMobileOpen(true)} />
        <main
          id="dayora-main"
          className="mx-auto w-full max-w-[1320px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12 lg:pt-8"
        >
          <div key={location.pathname} className="animate-rise">
            <Suspense
              fallback={
                <div className="grid min-h-[50vh] place-items-center">
                  <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted">
                    Loading
                  </p>
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>

      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-white/90 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 px-2 pb-1.5 pt-1">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[9.5px] font-medium transition-colors',
                  isActive ? 'text-lilac-700' : 'text-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'grid h-7 w-9 place-items-center rounded-full transition-colors',
                      isActive ? 'bg-lilac-100' : 'bg-transparent',
                    )}
                  >
                    <tab.icon className="h-[17px] w-[17px]" strokeWidth={1.9} />
                  </span>
                  {tab.label}
                </>
              )}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[9.5px] font-medium text-muted transition-colors hover:text-ink"
          >
            <span className="grid h-7 w-9 place-items-center">
              <Menu className="h-[17px] w-[17px]" strokeWidth={1.9} />
            </span>
            More
          </button>
        </div>
      </nav>
    </div>
  )
}
