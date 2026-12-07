import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/cn'

/** Horizontally centred page column matching the 1440px design grid (16px side margins on phones, as in every Figma · mobile frame; 108px at 1440). */
export function Container({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn('mx-auto w-full max-w-[1440px] px-4 md:px-10 xl:px-[108px]', className)}
      {...props}
    />
  )
}
