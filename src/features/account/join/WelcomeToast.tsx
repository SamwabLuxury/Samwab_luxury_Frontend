import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { routes } from '@/shared/config'
import type { ShoppingFrom } from '../model/authService'

export interface WelcomeState {
  firstName: string
  shoppingFrom: ShoppingFrom
}

const currencies: Record<ShoppingFrom, string> = {
  international: 'US dollars',
  nigeria: 'naira',
}

const SHOWN_FOR_MS = 12_000

/** "Welcome, Amara. Your account is ready.": shown on the page she joined from. */
export function WelcomeToast() {
  const location = useLocation()
  const welcome = (location.state as { welcome?: WelcomeState } | null)?.welcome
  const [dismissedKey, setDismissedKey] = useState<string | null>(null)
  const visible = welcome && dismissedKey !== location.key

  useEffect(() => {
    if (!welcome) return undefined
    const timer = window.setTimeout(() => setDismissedKey(location.key), SHOWN_FOR_MS)
    return () => window.clearTimeout(timer)
  }, [welcome, location.key])

  if (!visible) return null
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-6 z-40 mx-auto flex max-w-xl flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-espresso px-5 py-3.5 text-cream shadow-2xl"
    >
      <p className="text-[11px] leading-relaxed">
        <span className="block text-cream">
          Welcome{welcome.firstName ? `, ${welcome.firstName}` : ''}. Your account is ready.
        </span>
        <span className="block text-cream/70">
          You’re buying in {currencies[welcome.shoppingFrom]}. Selling and bidding can be switched
          on from your menu.
        </span>
      </p>
      <Link to={routes.myVault} className="text-[11px] text-cream underline underline-offset-2">
        Go to My Vault
      </Link>
    </div>
  )
}
