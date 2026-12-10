import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  className?: string
}) {
  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade bg-ink/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dayora-modal-title"
        className={cn(
          'relative w-full animate-pop rounded-[26px] border border-line bg-white shadow-lift',
          className ?? 'max-w-md',
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
          <div>
            <h2 id="dayora-modal-title" className="text-lg font-semibold tracking-[-0.01em] text-ink">
              {title}
            </h2>
            {description ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-lilac-50 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children ? <div className="px-6 pb-2">{children}</div> : null}
        {footer ? (
          <div className="mt-4 flex flex-wrap justify-end gap-2 rounded-b-[26px] border-t border-line/70 bg-lilac-50/40 px-6 py-4">
            {footer}
          </div>
        ) : (
          <div className="pb-4" />
        )}
      </div>
    </div>
  )
}
