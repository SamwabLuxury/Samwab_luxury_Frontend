import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { padNumber } from '@/shared/lib/text'
import { TextLink } from '@/shared/ui'

interface CheckoutStepProps {
  number: number
  title: string
  /** Serif question-style title ("How would you like to receive it?") instead of a label. */
  serif?: boolean
  change?: { to: string }
  children: ReactNode
}

/** A numbered checkout section: "01 Contact · Change". */
export function CheckoutStep({
  number,
  title,
  serif = false,
  change,
  children,
}: CheckoutStepProps) {
  return (
    <section className="border-t border-line py-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="flex items-baseline gap-3">
          <span className="font-mono text-[10px] text-muted">{padNumber(number)}</span>
          <span className={cn(serif ? 'font-serif text-xl' : 'text-sm font-medium text-ink')}>
            {title}
          </span>
        </h2>
        {change && <TextLink to={change.to}>Change</TextLink>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
