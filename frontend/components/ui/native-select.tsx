import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return <select data-slot="native-select" className={cn('min-h-11 w-full min-w-0 rounded-md border border-solid border-border bg-background px-3 py-2 font-sans text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-55', className)} {...props} />
}
