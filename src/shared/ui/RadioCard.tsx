import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'

interface RadioCardProps {
  name: string
  value: string
  checked: boolean
  onChange: () => void
  title: string
  description?: string
  /** Right-aligned note, e.g. "Free". */
  aside?: string
  /** Shown inside the card when it is selected, e.g. card fields or a time picker. */
  children?: ReactNode
  /** `card`: standalone bordered card. `row`: a row inside a grouped list. */
  variant?: 'card' | 'row'
}

/** A radio option presented as a selectable card. */
export function RadioCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  aside,
  children,
  variant = 'card',
}: RadioCardProps) {
  return (
    <div
      className={cn(
        variant === 'card' && 'rounded-[2px] border bg-white/60',
        variant === 'card' && (checked ? 'border-ink' : 'border-line'),
      )}
    >
      <label className="flex cursor-pointer items-start gap-3 px-4 py-3.5">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          className="mt-0.5 size-4 shrink-0 accent-espresso"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-ink">{title}</span>
          {description && (
            <span className="mt-0.5 block text-[10px] text-muted">{description}</span>
          )}
        </span>
        {aside && <span className="font-mono text-[10px] text-ink">{aside}</span>}
      </label>
      {checked && children && <div className="px-4 pb-4">{children}</div>}
    </div>
  )
}
