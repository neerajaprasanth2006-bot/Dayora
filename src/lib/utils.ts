import type { ClassValue } from 'clsx'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Joins class names together and lets later classes win conflicts.
 * Example: cn('px-4', isWide && 'px-8') -> 'px-8'
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
