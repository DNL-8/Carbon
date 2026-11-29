import type { ComponentProps, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type AlertProps = ComponentProps<'div'> & {
  severity?: 'error' | 'info' | 'success' | 'warning'
  action?: ReactNode
}

const colors = {
  error: 'border-red-400/60 bg-red-950/40 text-red-200',
  info: 'border-sky-400/60 bg-sky-950/40 text-sky-200',
  success: 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200',
  warning: 'border-amber-400/60 bg-amber-950/40 text-amber-200',
}

export function Alert({ severity = 'info', action, children, className, role, ...props }: AlertProps) {
  return <div data-slot="alert" role={role ?? (severity === 'error' || severity === 'warning' ? 'alert' : 'status')} className={cn('flex flex-wrap items-center gap-2 rounded-md border border-solid px-3 py-2 text-sm break-words', colors[severity], className)} {...props}>
    <div className="min-w-0 flex-1">{children}</div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
}
