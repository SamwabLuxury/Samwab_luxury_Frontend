import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/cn'

/** Horizontally centred page column matching the 1440px design grid (108px side margins). */
export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1440px] px-6 md:px-10 xl:px-[108px]', className)}
      {...props}
    />
  )
}
