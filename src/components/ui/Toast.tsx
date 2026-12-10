import { useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  const onDoneRef = useRef(onDone)

  useEffect(() => {
    onDoneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => onDoneRef.current(), 3200)
    return () => window.clearTimeout(timer)
  }, [message])

  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-1/2 z-[90] flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-pop items-center gap-2.5 rounded-full border border-line bg-white px-4 py-2.5 text-[12.5px] font-medium text-ink shadow-lift lg:bottom-8"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-mint-500" />
      <span className="truncate">{message}</span>
    </div>
  )
}
