import { useEffect } from 'react'
import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import { toOrder } from '../api/mapOrder'
import { getOrder } from '../api/ordersApi'
import type { Order } from '../types'
import { useOrders } from './useOrders'

/** How often an unpaid order is read again while Stripe confirms the payment to the API. */
const POLL_MS = 2_500

export interface OrderResult {
  order: Order | undefined
  status: 'loading' | 'ready' | 'missing' | 'error'
  error: unknown
  retry: () => void
}

function usePlaceholderOrder(id: string): OrderResult {
  const order = useOrders().findOrder(id)
  return {
    order,
    status: order ? 'ready' : 'missing',
    error: null,
    retry: () => undefined,
  }
}

/**
 * One order from GET /api/v1/orders/{id}/. While it waits for payment it is read again every few
 * seconds, so the page moves on by itself once Stripe confirms the card (status `paid`).
 */
function useApiOrder(id: string): OrderResult {
  const { user, status: session } = useSession()
  const { reload } = useOrders()
  const result = useQuery(session === 'ready' && user ? `order:${id}` : null, (signal) =>
    getOrder(id, signal),
  )
  const waiting = result.data?.status === 'pending_payment'
  const { retry } = result

  useEffect(() => {
    if (!waiting) return undefined
    const timer = window.setInterval(retry, POLL_MS)
    return () => window.clearInterval(timer)
  }, [waiting, retry])

  // Once paid or cancelled, her order list changes too.
  const settled = result.data?.status
  useEffect(() => {
    if (settled && settled !== 'pending_payment') reload()
  }, [settled, reload])

  if (session === 'ready' && !user) {
    return { order: undefined, status: 'missing', error: null, retry }
  }
  if (result.data) return { order: toOrder(result.data, user), status: 'ready', error: null, retry }
  if (result.status === 'error') {
    const missing =
      typeof result.error === 'object' &&
      result.error !== null &&
      'status' in result.error &&
      result.error.status === 404
    return { order: undefined, status: missing ? 'missing' : 'error', error: result.error, retry }
  }
  return { order: undefined, status: 'loading', error: null, retry }
}

export const useOrder: (id: string) => OrderResult =
  env.dataSource === 'api' ? useApiOrder : usePlaceholderOrder
