import { useRef, type ReactNode } from 'react'
import { useDialogFocus } from '@/shared/lib/useDialogFocus'
import { buttonStyles, CloseIcon, TextButton } from '@/shared/ui'

interface FilterSheetProps {
  /** "Show 127 pieces": how many pieces the chosen filters match. */
  matching: number
  onClear: () => void
  onClose: () => void
  children: ReactNode
}

/**
 * "Filters" on phones (Figma 02 · Shop states · mobile): a sheet over the shop. Choices apply
 * as they are made; "Show N pieces" closes it on the results.
 */
export function FilterSheet({ matching, onClear, onClose, children }: FilterSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  useDialogFocus(sheetRef, onClose)

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/45" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-sheet-title"
        tabIndex={-1}
        className="absolute inset-x-0 top-16 bottom-0 flex flex-col rounded-t-[20px] bg-cream outline-none"
      >
        <div className="flex items-center justify-between px-5 pt-4">
          <h2 id="filter-sheet-title" className="font-serif text-[32px] font-normal">
            Filters
          </h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="-mr-2.5 flex size-11 items-center justify-center text-ink"
          >
            <CloseIcon className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-1 pb-6">{children}</div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <TextButton onClick={onClear} className="min-h-11 text-[15px]">
            Clear all
          </TextButton>
          <button
            type="button"
            onClick={onClose}
            className={buttonStyles({ size: 'lg', className: 'px-5' })}
          >
            Show {matching.toLocaleString('en-US')} {matching === 1 ? 'piece' : 'pieces'}
          </button>
        </div>
      </div>
    </div>
  )
}

/** A titled group of choices inside the sheet, e.g. "Kept by". */
export function FilterSheetSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5 border-t border-line pt-3">
      <h3 className="px-4 text-[13px] font-medium tracking-[0.14em] text-muted uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}
