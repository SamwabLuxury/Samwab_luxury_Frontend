import { StrictMode, type ReactNode } from 'react'
import { SessionProvider } from '@/features/account'
import { BagProvider } from '@/features/bag'
import { OrdersProvider } from '@/features/checkout'
import { ShippingProvider } from '@/features/shipping'

/**
 * Composition root for app-wide context (theme, auth, data fetching, i18n…).
 * Add new providers here so main.tsx and App.tsx stay unchanged.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <StrictMode>
      <SessionProvider>
        <BagProvider>
          <OrdersProvider>
            <ShippingProvider>{children}</ShippingProvider>
          </OrdersProvider>
        </BagProvider>
      </SessionProvider>
    </StrictMode>
  )
}
