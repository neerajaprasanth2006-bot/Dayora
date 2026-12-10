import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export type ButtonVariant = 'primary' | 'lilac' | 'soft' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

const base =
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lilac-500/40 focus-visible:ring-offset-2'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-ink text-white shadow-[0_12px_26px_-16px_rgba(34,28,51,0.9)] hover:bg-[#332a4d] active:translate-y-px',
  lilac:
    'bg-lilac-600 text-white shadow-[0_12px_26px_-14px_rgba(108,71,207,0.95)] hover:bg-lilac-700 active:translate-y-px',
  soft: 'bg-lilac-100 text-lilac-800 hover:bg-lilac-200/80',
  outline:
    'border border-line bg-white text-ink hover:border-lilac-300 hover:bg-lilac-50/70',
  ghost: 'text-muted hover:bg-lilac-50 hover:text-ink',
  danger: 'bg-blush-100 text-blush-700 hover:bg-[#e58aae] hover:text-white',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10',
}

export function buttonStyles(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], className)
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonStyles(variant, size, className)} {...props} />
}
