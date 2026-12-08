import { useId, useRef, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { useDialogFocus } from '@/shared/lib/useDialogFocus'
import { CloseIcon } from './icons'

interface SheetProps {
  title: string
  onClose: () => void
  children: ReactNode
  /** Wider on computers, e.g. a list of recovery codes in two columns. */
  wide?: boolean
  /** On computers: a centred dialog (default) or a panel down the right edge (Figma 03 · Description). */
  side?: 'center' | 'right'
  /** Small caps line over the title, e.g. "Lot 01 · Hermès Kelly 28". */
  eyebrow?: string
  /** `serif` for the piece page's sheets (Figma 03); `sans` for account steps (Figma 07). */
  titleStyle?: 'sans' | 'serif'
}

/**
 * A step over the page: a sheet rising from the bottom on phones, a centred dialog on wider
 * screens (Figma 07 · Sign-in and security steps). Focus moves in and stays inside; Escape, ×
 * and the dimmed page close it; focus returns to whatever opened it.
 */
export function Sheet({
  title,
  onClose,
  children,
  wide = false,
  side = 'center',
  eyebrow,
  titleStyle = 'sans',
}: SheetProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  useDialogFocus(panelRef, onClose)

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-end justify-center',
        side === 'right' ? 'md:items-stretch md:justify-end' : 'md:items-center md:p-6',
      )}
    >
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/45" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-y-auto rounded-t-[20px] bg-cream px-6 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] outline-none',
          side === 'right'
            ? 'md:max-h-none md:max-w-[440px] md:rounded-none md:p-7 md:shadow-2xl'
            : 'md:max-h-[calc(100dvh-3rem)] md:rounded-[4px] md:p-7 md:shadow-2xl',
          side !== 'right' && (wide ? 'md:max-w-lg' : 'md:max-w-md'),
        )}
      >
        <span
          aria-hidden
          className="mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-ink/20 md:hidden"
        />
        <div className="flex items-start justify-between gap-4">
          <div>
            {eyebrow && (
              <p className="mb-1.5 text-[11px] tracking-[0.14em] text-muted uppercase md:text-[9px]">
                {eyebrow}
              </p>
            )}
            <h2
              id={titleId}
              className={cn(
                'leading-snug text-ink',
                titleStyle === 'serif'
                  ? 'font-serif text-[28px] font-normal md:text-2xl'
                  : 'text-[22px] font-medium md:text-lg',
              )}
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mt-2 -mr-3 flex size-11 shrink-0 items-center justify-center text-ink"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <div className="mt-3 text-[15px] leading-relaxed text-muted md:text-[13px]">{children}</div>
      </div>
    </div>
  )
}
