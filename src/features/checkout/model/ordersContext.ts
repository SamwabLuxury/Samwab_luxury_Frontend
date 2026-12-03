import { createContext } from 'react'
import type { Order } from '../types'

export type NewOrder = Omit<Order, 'id' | 'number' | 'status' | 'placedAt' | 'totals'>

export interface OrdersContextValue {
  /** Her orders, newest last for placeholder orders; as the API lists them otherwise. */
  orders: readonly Order[]
  /** By the id in its link, or by its order number ("2612-0042"). */
  findOrder: (idOrNumber: string) => Order | undefined
  /** Placeholder checkout only: records a paid order and returns it with its id and totals. */
  placeOrder: (order: NewOrder) => Order
  /** Reads her orders again (after paying or cancelling). */
  reload: () => void
}

export const OrdersContext = createContext<OrdersContextValue | null>(null)
