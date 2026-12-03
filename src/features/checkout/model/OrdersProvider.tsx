import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import { toOrder } from '../api/mapOrder'
import { listOrders } from '../api/ordersApi'
import { seedOrders } from '../data/orders.mock'
import { computeTotals } from '../lib/totals'
import type { Order } from '../types'
import { OrdersContext, type NewOrder, type OrdersContextValue } from './ordersContext'

/** Next id in the "YYMM-NNNN" style the receipts use. */
function nextOrderId(orders: readonly Order[]): string {
  const [prefix = '2611', last = '0000'] = (orders.at(-1)?.id ?? '2611-0000').split('-')
  return `${prefix}-${String(Number(last) + 1).padStart(4, '0')}`
}

const matches = (order: Order, idOrNumber: string) =>
  order.id === idOrNumber || order.number === idOrNumber

/** Placed orders for this visit, for the placeholder data. */
function PlaceholderOrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<readonly Order[]>(seedOrders)

  const placeOrder = useCallback(
    (input: NewOrder): Order => {
      const id = nextOrderId(orders)
      const order: Order = {
        ...input,
        id,
        number: id,
        status: 'paid',
        placedAt: new Date().toISOString(),
        totals: computeTotals(input.items, input.delivery),
      }
      setOrders((current) => [...current, order])
      return order
    },
    [orders],
  )

  const value = useMemo<OrdersContextValue>(
    () => ({
      orders,
      findOrder: (idOrNumber) => orders.find((order) => matches(order, idOrNumber)),
      placeOrder,
      reload: () => undefined,
    }),
    [orders, placeOrder],
  )

  return <OrdersContext value={value}>{children}</OrdersContext>
}

/** Her orders from GET /api/v1/orders/, while she is signed in. */
function ApiOrdersProvider({ children }: { children: ReactNode }) {
  const { user } = useSession()
  const list = useQuery(user ? `orders:${user.email}` : null, (signal) => listOrders(signal))

  const value = useMemo<OrdersContextValue>(() => {
    const orders = (list.data ?? []).map((order) => toOrder(order, user))
    return {
      orders,
      findOrder: (idOrNumber) => orders.find((order) => matches(order, idOrNumber)),
      placeOrder: () => {
        throw new Error('Orders are placed through POST /api/v1/orders/ (ApiCheckoutPage).')
      },
      reload: list.retry,
    }
  }, [list.data, list.retry, user])

  return <OrdersContext value={value}>{children}</OrdersContext>
}

/** Placeholder orders by default; her real orders when the app runs against the API. */
export const OrdersProvider =
  env.dataSource === 'api' ? ApiOrdersProvider : PlaceholderOrdersProvider
