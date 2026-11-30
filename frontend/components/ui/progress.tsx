import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type ProgressProps = Omit<ComponentProps<'progress'>, 'max'> & { value: number }

export function Progress({ value, className, ...props }: ProgressProps) {
  const percent = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0
  return <progress data-slot="progress" max={100} value={percent} className={cn('carbon-progress', className)} {...props} />
}
