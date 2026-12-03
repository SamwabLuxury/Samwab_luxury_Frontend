import { createContext, useContext } from 'react'

export type Destination = 'international' | 'nigeria'

export const destinations: Record<Destination, { label: string; currency: string }> = {
  international: { label: 'International', currency: 'USD' },
  nigeria: { label: 'Nigeria', currency: 'NGN' },
}

export interface ShippingContextValue {
  destination: Destination
  setDestination: (destination: Destination) => void
}

export const ShippingContext = createContext<ShippingContextValue | null>(null)

/** Where the visitor wants pieces delivered; decides what can be bought. */
export function useShipping(): ShippingContextValue {
  const context = useContext(ShippingContext)
  if (!context) throw new Error('useShipping must be used inside <ShippingProvider>')
  return context
}
