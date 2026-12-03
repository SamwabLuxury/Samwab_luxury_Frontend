import { StrictMode, type ReactNode } from 'react'
import { SessionProvider, type AuthService } from '@/features/account'
import { BagProvider } from '@/features/bag'
import { OrdersProvider } from '@/features/checkout'
import { ShippingProvider } from '@/features/shipping'

interface AppProvidersProps {
  children: ReactNode
  /** Where accounts live; tests pass a fresh set of placeholder accounts. */
  auth?: AuthService
}

/**
 * Composition root for app-wide context (theme, auth, data fetching, i18n…).
 * Add new providers here so main.tsx and App.tsx stay unchanged.
 */
export function AppProviders({ children, auth }: AppProvidersProps) {
  return (
    <StrictMode>
      <SessionProvider {...(auth ? { auth } : {})}>
        <BagProvider>
          <OrdersProvider>
            <ShippingProvider>{children}</ShippingProvider>
          </OrdersProvider>
        </BagProvider>
      </SessionProvider>
    </StrictMode>
  )
}
