import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { formatLongDate } from '../../lib/date'
import { pageTitleFor } from '../../lib/nav'
import { usePreview } from '../../lib/preview-store'
import { Avatar, initialsOf } from '../ui/Avatar'
import { ResetPreviewModal } from './ResetPreviewModal'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { data } = usePreview()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return

    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/80 backdrop-blur-xl">
        <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open navigation menu"
            className="grid h-9 w-9 place-items-center rounded-full text-ink transition-colors hover:bg-lilac-100 lg:hidden"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">
              {pageTitleFor(location.pathname)}
            </p>
          </div>

          <span className="hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-muted md:inline-flex">
            <CalendarDays className="h-3.5 w-3.5 text-lilac-500" />
            {formatLongDate()}
          </span>

          <span
            className="hidden items-center gap-1.5 rounded-full bg-lilac-100/80 px-2.5 py-1.5 text-[10px] font-medium text-lilac-800 sm:inline-flex"
            title="Your records are saved in this browser and stay after a refresh."
          >
            <Sparkles className="h-3 w-3" />
            Saved locally
          </span>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label={`${initialsOf(data.profile.fullName)} — ${data.profile.fullName}, open profile menu`}
              className="flex items-center gap-1.5 rounded-full border border-line bg-white p-1 pr-2 transition-colors hover:border-lilac-300"
            >
              <Avatar name={data.profile.fullName} className="h-7 w-7 text-[10px]" />
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-[272px] animate-pop rounded-2xl border border-line bg-white p-2 shadow-lift"
              >
                <div className="px-3 pb-3 pt-2">
                  <p className="text-sm font-semibold text-ink">{data.profile.fullName}</p>
                  <p className="truncate text-xs text-muted">{data.profile.email}</p>
                  <p className="mt-2.5 rounded-lg border border-line/70 bg-lilac-50/70 px-2.5 py-1.5 text-[10px] leading-relaxed text-lilac-800">
                    Your records are saved in this browser
                  </p>
                </div>
                <div className="my-1 h-px bg-line" />
                <Link
                  to="/app"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink transition-colors hover:bg-lilac-50"
                >
                  <LayoutDashboard className="h-4 w-4 text-muted" />
                  Dashboard
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false)
                    setResetOpen(true)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-ink transition-colors hover:bg-lilac-50"
                >
                  <RotateCcw className="h-4 w-4 text-muted" />
                  Reset workspace data
                </button>
                <Link
                  to="/"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-ink transition-colors hover:bg-lilac-50"
                >
                  <ArrowLeft className="h-4 w-4 text-muted" />
                  Back to landing page
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <ResetPreviewModal open={resetOpen} onClose={() => setResetOpen(false)} />
    </>
  )
}
