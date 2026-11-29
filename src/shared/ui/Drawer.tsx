import { useEffect, useRef, type ReactNode } from 'react'
import { useDismiss } from '@/shared/lib/useDismiss'

interface DrawerProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Side panel over the page for a focused decision. Closes on Escape, outside click or ×. */
export function Drawer({ title, onClose, children }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  useDismiss(panelRef, onClose)

  useEffect(() => {
    panelRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 bg-ink/45">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-cream p-6 shadow-2xl focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-serif text-3xl font-normal">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="text-lg leading-none text-ink"
          >
            ×
          </button>
        </div>
        <div className="mt-6 flex-1">{children}</div>
      </div>
    </div>
  )
}
