import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, 'type'> {
  children: ReactNode
}

/** A square checkbox with its label beside it; the whole row is clickable. */
export function Checkbox({ children, className, ...props }: CheckboxProps) {
  return (
    <label className={cn('flex items-start gap-2.5 text-[11px] text-ink', className)}>
      <input
        type="checkbox"
        className="mt-px size-3.5 shrink-0 rounded-[2px] border-line accent-espresso"
        {...props}
      />
      <span>{children}</span>
    </label>
  )
}
