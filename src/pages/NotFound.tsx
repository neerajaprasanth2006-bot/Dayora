import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Wordmark } from '../components/brand/Brand'
import { buttonStyles } from '../components/ui/Button'

export function NotFound() {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden bg-canvas px-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid opacity-70"
      />
      <div className="relative w-full max-w-md text-center">
        <div className="flex justify-center">
          <Wordmark />
        </div>
        <p className="mt-10 font-display text-[92px] leading-none text-lilac-300">404</p>
        <h1 className="mt-2 font-display text-3xl text-ink">This page drifted away</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
          The link may be old, or the page may not exist yet. Your days are still waiting for you
          on the dashboard.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/app" className={buttonStyles('primary', 'md')}>
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <Link to="/" className={buttonStyles('outline', 'md')}>
            Visit the landing page
          </Link>
        </div>
      </div>
    </div>
  )
}
