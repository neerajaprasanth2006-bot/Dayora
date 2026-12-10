import { Link, NavLink } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { NAV_GROUPS, SETTINGS_ITEM, type NavItem } from '../../lib/nav'
import { usePreview } from '../../lib/preview-store'
import { cn } from '../../lib/utils'
import { Wordmark } from '../brand/Brand'
import { Avatar } from '../ui/Avatar'

function SidebarLink({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] transition-colors duration-200',
          isActive
            ? 'bg-white font-medium text-ink shadow-[0_6px_16px_-10px_rgba(89,59,171,0.55)] ring-1 ring-line/70'
            : 'text-muted hover:bg-white/70 hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              'grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors',
              isActive
                ? 'bg-lilac-100 text-lilac-700'
                : 'text-muted group-hover:text-lilac-700',
            )}
          >
            <item.icon className="h-[15px] w-[15px]" strokeWidth={1.9} />
          </span>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {isActive ? <span className="h-1.5 w-1.5 rounded-full bg-lilac-500" /> : null}
        </>
      )}
    </NavLink>
  )
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = usePreview()

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="px-5 pb-4 pt-6">
        <Link
          to="/"
          onClick={onNavigate}
          aria-label="Dayora home"
          className="inline-flex rounded-lg"
        >
          <Wordmark markClassName="h-8 w-8" textClassName="text-[25px]" />
        </Link>
        <p className="mt-3 pl-0.5 text-[9px] font-medium uppercase tracking-[0.22em] text-muted">
          Life, in perspective
        </p>
      </div>

      <nav className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group, index) => (
          <div key={group.label} className={cn(index > 0 && 'mt-4')}>
            <p className="px-3 pb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-muted">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <SidebarLink key={item.to} item={item} onNavigate={onNavigate} />
              ))}
            </div>
          </div>
        ))}

        <div className="mx-3 my-4 h-px bg-line" />
        <SidebarLink item={SETTINGS_ITEM} onNavigate={onNavigate} />
      </nav>

      <div className="m-3 shrink-0 rounded-2xl border border-line bg-gradient-to-br from-lilac-50 via-white to-white p-3">
        <div className="flex items-center gap-2.5">
          <Avatar name={data.profile.fullName} className="h-9 w-9 text-[10px]" />
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-ink">
              {data.profile.fullName}
            </p>
            <p className="truncate text-[10px] text-muted">Personal workspace</p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-line/70 bg-white/80 px-2 py-1.5 text-[10px] text-muted">
          <ShieldCheck className="h-3 w-3 shrink-0 text-mint-500" />
          Saved on this device
        </div>
      </div>
    </div>
  )
}
