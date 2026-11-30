import type { ComponentProps } from 'react'
import { Slot } from 'radix-ui'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const buttonVariants = cva(
  'inline-flex min-h-11 items-center justify-center gap-2 whitespace-normal rounded-md border border-solid px-4 py-2 font-sans text-sm font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-55',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground hover:opacity-90',
        outline: 'border-primary bg-transparent text-primary hover:bg-primary/10',
        secondary: 'border-transparent bg-secondary text-secondary-foreground hover:opacity-90',
        ghost: 'border-transparent bg-transparent text-foreground hover:bg-accent',
        success: 'border-success bg-success text-background hover:opacity-90',
        destructive: 'border-transparent bg-transparent text-red-300 hover:bg-red-950/40',
        google: 'border-transparent bg-zinc-100 text-background hover:bg-white',
      },
      size: {
        default: 'min-h-11 px-4',
        icon: 'size-11 p-0',
      },
      fullWidth: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'default', size: 'default', fullWidth: false },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }

export function Button({ className, variant, size, fullWidth, asChild = false, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, fullWidth }), className)} {...(!asChild ? { type: type ?? 'button' } : {})} {...props} />
}
