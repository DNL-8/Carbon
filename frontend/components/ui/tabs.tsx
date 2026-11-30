'use client'

import type { ComponentProps } from 'react'
import { Tabs as Primitive } from 'radix-ui'
import { cn } from '@/lib/utils'

export const Tabs = Primitive.Root

export function TabsList({ className, ...props }: ComponentProps<typeof Primitive.List>) {
  return <Primitive.List className={cn('flex flex-wrap gap-1 border-b border-solid border-border pb-1', className)} {...props} />
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return <Primitive.Trigger data-slot="tabs-trigger" className={cn('min-h-11 flex-1 cursor-pointer rounded-md border-0 bg-transparent px-3 py-2 font-sans text-sm font-semibold text-muted-foreground data-[state=active]:bg-primary/10 data-[state=active]:text-primary focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-55', className)} {...props} />
}

export function TabsContent({ className, ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content className={cn('mt-3 min-w-0 focus-visible:outline-2 focus-visible:outline-ring', className)} {...props} />
}
