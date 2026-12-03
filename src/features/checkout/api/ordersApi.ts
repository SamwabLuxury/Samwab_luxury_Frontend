/**
 * Checkout and orders (API reference, section 8). The bag is one order and one card payment;
 * an order becomes `paid` only once Stripe confirms the payment to the API.
 */
import type { PieceDto } from '@/features/catalog'
import { apiRequest, fetchUpTo, type Money } from '@/shared/api'

export type OrderStatusDto =
  | 'pending_payment'
  | 'paid'
  | 'cancelled'
  | 'refunded'
  | 'authenticating'
  | 'awaiting_intake'
  | 'buyer_confirming'
  | 'buyer_deciding'
  | 'completed'
  | 'delivered'
  | 'reserved'
  | 'return_requested'
  | 'returned'
  | 'shipped'
  | 'stored'
  | 'verified'

export type AcquisitionSource =
  'instagram' | 'tiktok' | 'ebay' | 'whatnot' | 'whatsapp' | 'friend' | 'search' | 'other'

export interface OrderItemDto {
  position: number
  listing_id: string
  kind: string
  /** The piece as on a shop card. */
  piece: PieceDto
  price: Money
}

export interface OrderDto {
  id: string
  /** "2612-0042": year, month, then a count that restarts every month. */
  order_number: string
  channel: string
  status: OrderStatusDto
  piece_count: number
  items: OrderItemDto[]
  subtotal: Money
  tax: Money
  total: Money
  reservation_deposit: Money
  amount_due: Money
  /** As Stripe reports it ("Visa", "Apple Pay"…); null until paid. */
  paid_with: string | null
  paid_at?: string | null
  /** Pieces are held until then; after it an unpaid order is cancelled (hold_expired). */
  pay_by: string | null
  reserved_until: string | null
  delivery_choice: 'buyer_courier' | 'keep_in_vault'
  acquisition_source: AcquisitionSource | '' | null
  bring_in_deadline: string | null
  return_window_ends_at: string | null
  buyer_confirmation_required: boolean
  cancel_reason: string
  timeline: { status: OrderStatusDto; at: string }[]
  created_at: string
}

export interface NewOrderDto {
  /** Every piece in the bag, in the order shown (1 to 10, each once). Never send a price. */
  listing_ids: string[]
  payment_option: 'pay_in_full'
  delivery_choice: 'buyer_courier'
  shipping_address_id: string
  acquisition_source?: AcquisitionSource
}

export interface PlacedOrderDto {
  order: OrderDto
  /** Mount Stripe's Payment Element with this and confirm the card in the browser. */
  payment: { client_secret: string }
}

/**
 * Places the order and opens its payment. `idempotencyKey` is a new UUID per press of Pay;
 * resending with the same key returns the first answer, never a second order.
 */
export function placeOrder(order: NewOrderDto, idempotencyKey: string) {
  return apiRequest<PlacedOrderDto>('/api/v1/orders/', {
    method: 'POST',
    body: order,
    idempotencyKey,
  })
}

export function getOrder(id: string, signal?: AbortSignal) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/`, signal ? { signal } : {})
}

/** Her orders as a buyer, newest first. */
export async function listOrders(signal?: AbortSignal): Promise<OrderDto[]> {
  const { items } = await fetchUpTo<OrderDto>('/api/v1/orders/', { role: 'buyer' }, 100, signal)
  return items
}

/**
 * Cancels while waiting for payment (409 order_not_cancellable after). If the payment went
 * through at that moment, 409 order_already_paid.
 */
export function cancelOrder(id: string) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/cancel/`, {
    method: 'POST',
    body: {},
  })
}
