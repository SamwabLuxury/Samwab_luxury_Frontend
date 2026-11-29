import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/shared/lib/cn'

export function TextInput({ className, type = 'text', ...props }: ComponentPropsWithRef<'input'>) {
  return (
    <input
      type={type}
      className={cn(
        'h-10 w-full rounded-[2px] border border-line bg-white px-3 text-xs text-ink',
        'placeholder:text-muted focus:border-gold focus:outline-none',
        className,
      )}
      {...props}
    />
  )
}
