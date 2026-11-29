import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { seedOrders } from '../data/orders.mock'
import { computeTotals } from '../lib/totals'
import type { Order } from '../types'
import { OrdersContext, type NewOrder, type OrdersContextValue } from './ordersContext'

/** Next id in the "YYMM-NNNN" style the receipts use. */
function nextOrderId(orders: readonly Order[]): string {
  const [prefix = '2611', last = '0000'] = (orders.at(-1)?.id ?? '2611-0000').split('-')
  return `${prefix}-${String(Number(last) + 1).padStart(4, '0')}`
}

/** Placed orders for this session. Swap the internals for the orders API later. */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<readonly Order[]>(seedOrders)

  const placeOrder = useCallback(
    (input: NewOrder): Order => {
      const order: Order = {
        ...input,
        id: nextOrderId(orders),
        placedAt: new Date().toISOString(),
        totals: computeTotals(input.items, input.delivery),
      }
      setOrders((current) => [...current, order])
      return order
    },
    [orders],
  )

  const value = useMemo<OrdersContextValue>(
    () => ({ orders, findOrder: (id) => orders.find((order) => order.id === id), placeOrder }),
    [orders, placeOrder],
  )

  return <OrdersContext value={value}>{children}</OrdersContext>
}
