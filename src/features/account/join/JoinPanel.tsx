import { useRef, type ReactNode } from 'react'
import { useDismiss } from '@/shared/lib/useDismiss'
import { cn } from '@/shared/lib/cn'
import { CloseIcon, Monogram, Wordmark } from '@/shared/ui'

interface JoinPanelProps {
  title: string
  /** Current step and how many there are, for the dots; omitted on screens outside the steps. */
  step?: { current: number; total: number } | undefined
  /** Shows the Samwab mark above the title (the first step). */
  branded?: boolean
  onClose: () => void
  children: ReactNode
}

/** The cream card "Join Samwab" steps sit in, over the dimmed page. */
export function JoinPanel({ title, step, branded = false, onClose, children }: JoinPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useDismiss(panelRef, onClose)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-espresso/55 p-4">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-[380px] bg-cream px-7 pt-5 pb-7 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          {step ? (
            <p className="flex items-center gap-1.5 font-mono text-[9px] text-muted">
              <span aria-hidden className="flex gap-1">
                {Array.from({ length: step.total }, (_, index) => (
                  <span
                    key={index}
                    className={cn(
                      'size-1.5 rounded-full',
                      index < step.current ? 'bg-gold' : 'bg-sand',
                    )}
                  />
                ))}
              </span>
              <span>
                {step.current} of {step.total}
              </span>
            </p>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-1 p-1 text-ink hover:text-muted"
          >
            <CloseIcon className="size-3.5" />
          </button>
        </div>

        {branded && (
          <div className="mt-5 flex items-center gap-3 text-ink">
            <Monogram size="md" className="size-7 text-sm" />
            <span aria-hidden className="h-6 w-px bg-ink/25" />
            <Wordmark className="text-base" />
          </div>
        )}
        <h2 className="mt-4 font-serif text-[28px] leading-tight font-normal">{title}</h2>
        {children}
      </div>
    </div>
  )
}
