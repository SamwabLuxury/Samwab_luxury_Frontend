import { useEffect, useState } from 'react'
import { Link, useLocation } from '@/shared/router'

/** A short confirmation after an account step, e.g. "Password changed." */
export interface AccountToast {
  title: string
  body?: string
  action?: { label: string; to: string }
}

const SHOWN_FOR_MS = 12_000

/** Shows the toast carried in the location state (`{ toast }`) on the page it lands on. */
export function AccountToastHost() {
  const location = useLocation()
  const toast = (location.state as { toast?: AccountToast } | null)?.toast
  const [dismissedKey, setDismissedKey] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setDismissedKey(location.key), SHOWN_FOR_MS)
    return () => window.clearTimeout(timer)
  }, [toast, location.key])

  if (!toast || dismissedKey === location.key) return null
  return (
    <div
      role="status"
      className="fixed inset-x-4 top-28 z-40 mx-auto flex max-w-lg items-start justify-between gap-6 bg-espresso px-5 py-3.5 text-cream shadow-2xl"
    >
      <p className="flex gap-3 text-[11px] leading-relaxed">
        <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold" />
        <span>
          <span className="block text-cream">{toast.title}</span>
          {toast.body && <span className="block text-cream/70">{toast.body}</span>}
        </span>
      </p>
      {toast.action && (
        <Link
          to={toast.action.to}
          className="shrink-0 text-[11px] text-gold-soft underline underline-offset-2"
        >
          {toast.action.label}
        </Link>
      )}
    </div>
  )
}
