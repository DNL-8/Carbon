'use client'

import type { ComponentProps } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { cn } from '@/lib/utils'

export const Dialog = Primitive.Root
export const DialogDescription = Primitive.Description

export function DialogContent({ className, children, ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Portal>
    <Primitive.Overlay className="carbon-dialog-overlay" />
    <Primitive.Content className={cn('carbon-dialog-content', className)} {...props}>{children}</Primitive.Content>
  </Primitive.Portal>
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof Primitive.Title>) {
  return <Primitive.Title className={cn('carbon-dialog-title', className)} {...props} />
}

export function DialogActions({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('carbon-dialog-actions', className)} {...props} />
}
