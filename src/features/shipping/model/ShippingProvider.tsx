import { useMemo, useState, type ReactNode } from 'react'
import { ShippingContext, type Destination } from './shipping'

export function ShippingProvider({ children }: { children: ReactNode }) {
  const [destination, setDestination] = useState<Destination>('international')
  const value = useMemo(() => ({ destination, setDestination }), [destination])
  return <ShippingContext value={value}>{children}</ShippingContext>
}
