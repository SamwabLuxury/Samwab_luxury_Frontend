import { useRef, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useDismiss } from '@/shared/lib/useDismiss'
import { CloseIcon } from '@/shared/ui'

interface AuthPanelProps {
  title: string
  /** Line under the title, e.g. "Welcome back." */
  subtitle?: ReactNode
  /** Current step and how many there are; omitted on single screens such as sign-in. */
  step?: { current: number; total: number } | undefined
  /** A problem with the whole form, shown as a red band above the fields. */
  alert?: ReactNode
  onClose: () => void
  children: ReactNode
}

/** The cream card sign-in, joining and password reset happen in, over the dimmed page. */
export function AuthPanel({ title, subtitle, step, alert, onClose, children }: AuthPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useDismiss(panelRef, onClose)

  return (
    // The page behind scrolls inside the overlay, so a tall step on a short phone can always be
    // scrolled top to bottom. Phones start at the top, so the card doesn't jump when the keyboard
    // closes; larger screens centre it.
    <div className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-espresso/55">
      <div className="flex min-h-full items-start justify-center px-4 py-6 sm:items-center">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="w-full max-w-[380px] bg-cream px-6 pt-5 pb-7 shadow-2xl sm:px-7"
        >
          <div className="flex items-center justify-between">
            {step ? (
              <p className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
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

          <h2 className="mt-3 font-serif text-[28px] leading-tight font-normal">{title}</h2>
          {subtitle && <p className="mt-1.5 text-xs leading-relaxed text-muted">{subtitle}</p>}
          {alert && (
            <p
              role="alert"
              className="mt-4 border border-danger/30 bg-danger/5 px-3 py-2.5 text-[11px] leading-relaxed text-danger"
            >
              {alert}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>
  )
}
