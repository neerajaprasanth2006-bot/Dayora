import type { SeasonKey } from '../../lib/season'
import { cn } from '../../lib/utils'

/**
 * Quiet seasonal illustrations. They sit behind content, never intercept
 * pointer events, and use the current theme's accent variables.
 */
export function SeasonalDecor({
  season,
  className,
}: {
  season: SeasonKey
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      {season === 'spring' ? <SpringDecor /> : null}
      {season === 'summer' ? <SummerDecor /> : null}
      {season === 'autumn' ? <AutumnDecor /> : null}
      {season === 'winter' ? <WinterDecor /> : null}
    </div>
  )
}

function SpringDecor() {
  return (
    <>
      <Flower className="absolute -right-6 -top-8 h-36 w-36 opacity-70 season-drift" />
      <Flower
        className="absolute -bottom-10 left-[6%] h-28 w-28 opacity-45 season-drift-slow"
        style={{ animationDelay: '-3s' }}
      />
      <Flower
        className="absolute right-[18%] top-[42%] h-16 w-16 opacity-35 season-drift"
        style={{ animationDelay: '-7s' }}
      />
      <Leaf
        className="absolute bottom-[18%] right-[8%] h-20 w-20 rotate-[18deg] opacity-40 season-drift-slow"
        color="var(--season-accent-2)"
      />
      <span className="absolute left-[42%] top-[12%] h-1.5 w-1.5 rounded-full bg-lilac-300 opacity-60" />
      <span className="absolute right-[35%] top-[70%] h-1 w-1 rounded-full bg-blush-500 opacity-50" />
    </>
  )
}

function Flower({
  className,
  style,
}: {
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} fill="none">
      <g fill="var(--season-accent)" opacity="0.55">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse
            key={angle}
            cx="50"
            cy="27"
            rx="13"
            ry="20"
            transform={`rotate(${angle} 50 50)`}
          />
        ))}
      </g>
      <circle cx="50" cy="50" r="10" fill="var(--season-accent-2)" opacity="0.85" />
    </svg>
  )
}

function Leaf({
  className,
  color,
  style,
}: {
  className?: string
  color?: string
  style?: React.CSSProperties
}) {
  return (
    <svg viewBox="0 0 100 120" className={className} style={style} fill="none">
      <path
        d="M50 6C82 28 84 72 50 114C16 72 18 28 50 6Z"
        fill={color ?? 'var(--season-accent-2)'}
        opacity="0.55"
      />
      <path
        d="M50 20V100M50 48L34 62M50 70L65 82M50 84L38 94"
        stroke="var(--color-canvas)"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />
    </svg>
  )
}

function SummerDecor() {
  return (
    <>
      <svg
        viewBox="0 0 200 200"
        className="absolute -right-10 -top-12 h-56 w-56 opacity-70 season-drift"
        fill="none"
      >
        <circle cx="100" cy="100" r="34" fill="var(--season-accent)" opacity="0.2" />
        <circle cx="100" cy="100" r="21" fill="var(--season-accent-2)" opacity="0.35" />
        {Array.from({ length: 12 }).map((_, index) => (
          <line
            key={index}
            x1="100"
            y1="58"
            x2="100"
            y2="40"
            stroke="var(--season-accent)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.45"
            transform={`rotate(${index * 30} 100 100)`}
          />
        ))}
      </svg>
      <span className="absolute left-[7%] top-[24%] h-2 w-2 rounded-full bg-blush-500 opacity-40" />
      <span className="absolute bottom-[20%] right-[12%] h-2.5 w-2.5 rounded-full bg-mint-500 opacity-40" />
      <span className="absolute bottom-[34%] left-[22%] h-1.5 w-1.5 rounded-full bg-lilac-500 opacity-45" />
      <svg
        viewBox="0 0 120 120"
        className="absolute -bottom-6 left-[4%] h-32 w-32 opacity-35 season-drift-slow"
        fill="none"
      >
        <path
          d="M60 108C60 72 38 56 14 48M60 108C60 72 82 56 106 48"
          stroke="var(--season-accent-2)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </>
  )
}

function AutumnDecor() {
  return (
    <>
      <Leaf
        className="absolute -right-7 -top-5 h-28 w-28 rotate-[32deg] opacity-60 season-drift"
        color="var(--season-accent)"
      />
      <Leaf
        className="absolute right-[12%] top-[46%] h-16 w-16 -rotate-[24deg] opacity-35 season-drift-slow"
        color="var(--season-accent-2)"
      />
      <Leaf
        className="absolute -bottom-7 left-[5%] h-24 w-24 -rotate-[40deg] opacity-45 season-drift"
        color="var(--season-accent-3)"
        style={{ animationDelay: '-5s' }}
      />
      <span className="absolute bottom-[28%] left-[36%] h-1.5 w-1.5 rounded-full bg-peach-500 opacity-50" />
      <span className="absolute right-[32%] top-[18%] h-1 w-1 rounded-full bg-sand-500 opacity-50" />
    </>
  )
}

function WinterDecor() {
  return (
    <>
      <Snowflake
        className="absolute -right-5 -top-6 h-32 w-32 opacity-50 season-drift-slow"
        color="var(--season-accent)"
      />
      <Snowflake
        className="absolute bottom-[16%] left-[5%] h-20 w-20 opacity-40 season-drift"
        color="var(--season-accent-3)"
        style={{ animationDelay: '-6s' }}
      />
      <Snowflake
        className="absolute right-[26%] top-[38%] h-10 w-10 opacity-30 season-drift-slow"
        color="var(--season-accent-2)"
        style={{ animationDelay: '-2s' }}
      />
      <span className="absolute left-[30%] top-[12%] h-1.5 w-1.5 rounded-full bg-sky-500 opacity-50" />
      <span className="absolute bottom-[30%] right-[10%] h-1 w-1 rounded-full bg-lilac-400 opacity-50" />
      <span className="absolute right-[45%] top-[6%] h-1 w-1 rounded-full bg-sky-500 opacity-40" />
    </>
  )
}

function Snowflake({
  className,
  color,
  style,
}: {
  className?: string
  color?: string
  style?: React.CSSProperties
}) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} fill="none">
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 50 50)`}>
          <line
            x1="50"
            y1="50"
            x2="50"
            y2="8"
            stroke={color ?? 'var(--season-accent)'}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M50 26L41 17M50 26L59 17M50 17L43 10M50 17L57 10"
            stroke={color ?? 'var(--season-accent)'}
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      ))}
      <circle cx="50" cy="50" r="4" fill={color ?? 'var(--season-accent)'} opacity="0.7" />
    </svg>
  )
}
