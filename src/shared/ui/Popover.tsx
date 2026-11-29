import { useCallback, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useDismiss } from '@/shared/lib/useDismiss'

export interface PopoverTriggerProps {
  'aria-expanded': boolean
  'aria-controls': string
  onClick: () => void
}

interface PopoverProps {
  /** Accessible name for the panel. */
  label: string
  /** Render the trigger; spread `props` onto a <button>. */
  trigger: (props: PopoverTriggerProps, open: boolean) => ReactNode
  /** Panel content; receives `close` so it can dismiss itself. */
  children: (close: () => void) => ReactNode
  align?: 'start' | 'end'
  panelClassName?: string
}

/** Floating panel anchored to a trigger. Closes on outside click and Escape. */
export function Popover({
  label,
  trigger,
  children,
  align = 'start',
  panelClassName,
}: PopoverProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, close, open)

  return (
    <div ref={rootRef} className="relative">
      {trigger(
        {
          'aria-expanded': open,
          'aria-controls': panelId,
          onClick: () => setOpen((value) => !value),
        },
        open,
      )}
      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={label}
          className={cn(
            'absolute top-full z-40 mt-1.5 w-64 rounded-[3px] border border-line bg-white',
            'shadow-[0_12px_32px_-12px_rgb(42_32_28/0.25)]',
            align === 'end' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  )
}
