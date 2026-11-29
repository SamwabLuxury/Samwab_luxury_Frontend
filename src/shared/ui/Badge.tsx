import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/cn'

/** Small pill label, e.g. "Sold" on a product image. */
export function Badge({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-paper/90 px-2.5 py-0.5 text-micro font-medium text-ink',
        className,
      )}
      {...props}
    />
  )
}
