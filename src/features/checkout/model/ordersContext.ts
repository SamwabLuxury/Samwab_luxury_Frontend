import { createContext } from 'react'
import type { Order } from '../types'

export type NewOrder = Omit<Order, 'id' | 'placedAt' | 'totals'>

export interface OrdersContextValue {
  orders: readonly Order[]
  findOrder: (id: string) => Order | undefined
  /** Records a paid order and returns it with its id and totals. */
  placeOrder: (order: NewOrder) => Order
}

export const OrdersContext = createContext<OrdersContextValue | null>(null)
