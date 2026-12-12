import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

const tones = {
  low: 'bg-green-700/15 text-green-800 dark:text-green-200',
  medium: 'bg-amber-700/15 text-amber-900 dark:text-amber-100',
  high: 'bg-rose-700/15 text-rose-900 dark:text-rose-100',
  neutral: 'bg-muted text-muted-foreground',
} as const

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', tones[tone], className)}
      {...props}
    />
  )
}
