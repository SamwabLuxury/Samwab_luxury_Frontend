import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/cn'

export type PillVariant = 'solid' | 'outline' | 'pending'

const variants: Record<PillVariant, string> = {
  solid: 'border-espresso bg-espresso text-cream',
  outline: 'border-gold-soft text-ink',
  pending: 'border-dashed border-gold text-ink',
}

type PillProps = ComponentPropsWithoutRef<'span'> & {
  variant?: PillVariant
  /** Leading dot, e.g. for status pills like "• Verified". */
  dot?: boolean
}

/** Rounded status or tag label: "Verified", "Verification pending", "Filmed". */
export function Pill({
  variant = 'outline',
  dot = false,
  className,
  children,
  ...props
}: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] whitespace-nowrap',
        variants[variant],
        className,
      )}
      {...props}
    >
      {dot && <span aria-hidden className="size-1 rounded-full bg-gold" />}
      {children}
    </span>
  )
}
