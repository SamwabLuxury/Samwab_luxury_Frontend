import { useContext } from 'react'
import { OrdersContext, type OrdersContextValue } from './ordersContext'

export function useOrders(): OrdersContextValue {
  const context = useContext(OrdersContext)
  if (!context) throw new Error('useOrders must be used inside <OrdersProvider>')
  return context
}
