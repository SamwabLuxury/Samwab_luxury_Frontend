import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { ChevronDownIcon } from './icons'
import { Popover } from './Popover'

export type DropdownVariant = 'pill' | 'primary'

interface DropdownProps {
  label: string
  /** Highlights the trigger, e.g. when its filter narrows results. */
  active?: boolean
  icon?: ReactNode
  variant?: DropdownVariant
  align?: 'start' | 'end'
  panelClassName?: string
  /** Panel content; receives `close` so it can dismiss itself. */
  children: (close: () => void) => ReactNode
}

/** Pill-shaped trigger that opens a floating panel. Closes on outside click and Escape. */
export function Dropdown({
  label,
  active = false,
  icon,
  variant = 'pill',
  align = 'start',
  panelClassName,
  children,
}: DropdownProps) {
  return (
    <Popover
      label={label}
      align={align}
      {...(panelClassName ? { panelClassName } : {})}
      trigger={(props, open) => (
        <button
          type="button"
          {...props}
          className={cn(
            'flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[11px] whitespace-nowrap transition-colors',
            variant === 'primary'
              ? 'border-espresso bg-espresso text-cream hover:bg-ink'
              : open || active
                ? 'border-ink/70 bg-white text-ink'
                : 'border-transparent bg-sand text-ink hover:bg-sand/70',
          )}
        >
          {icon}
          {label}
          {variant === 'pill' && (
            <ChevronDownIcon className={cn('size-3 transition-transform', open && 'rotate-180')} />
          )}
        </button>
      )}
    >
      {children}
    </Popover>
  )
}

/** Footer row for a dropdown panel, e.g. "All 38 houses · Clear". */
export function DropdownFooter({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
      {children}
    </div>
  )
}

/** Small heading inside a dropdown panel that groups several controls. */
export function DropdownSection({ title }: { title: string }) {
  return (
    <p className="px-4 pt-3 text-[10px] font-medium tracking-[0.14em] text-muted uppercase">
      {title}
    </p>
  )
}
