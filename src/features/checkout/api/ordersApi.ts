/**
 * Checkout and orders (API reference, section 8). The bag is one order and one card payment;
 * an order becomes `paid` only once Stripe confirms the payment to the API. After payment (build
 * E34): shipped → delivered → 12 hours to ask for a return → completed. Refunds: build E33.
 */
import type { PieceDto } from '@/features/catalog'
import { apiRequest, fetchUpTo, type Money } from '@/shared/api'
import type { DeliveryCode } from './deliveryChoices'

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

/** A refund staff made in the admin (build E33); the site only shows it. */
export interface RefundDto {
  id: string
  amount: Money
  /** pending: Stripe is sending it. sent: it reached her card. failed: staff will try again. */
  status: 'pending' | 'sent' | 'failed'
  reason: string
  /** Why, in words: show as written. */
  reason_label: string
  /** The pieces it was for (match to items[].listing_id); [] for an amount such as goodwill. */
  listing_ids: string[]
  created_at: string
}

export type ReturnReason = 'changed_mind' | 'not_as_described'

/** Her return, once she asks (build E34). */
export interface ReturnRequestDto {
  /** "R-2612-0001": she writes it on the parcel. */
  reference: string
  reason: ReturnReason
  reason_label: string
  /** claim_sent → (declined | started); started → checked. */
  status: 'claim_sent' | 'started' | 'declined' | 'checked'
  note: string | null
  /** Our answer to a claim, shown as written. */
  message: string | null
  /** The vault's address lines, once the return has started; null before. */
  send_to: string[] | null
  requested_at: string
  decided_at: string | null
  checked_at: string | null
}

/** Collecting at the vault (build E34; not switched on yet). */
export interface CollectionDto {
  vault: string
  /** Null until she has paid. */
  address: string[] | null
  hours: string
  status: 'not_booked' | 'booked' | 'collected'
  collection_at: string | null
  collector_name: string | null
  collected_at: string | null
}

/** Her own courier (E31): the booking, then the hand-over. */
export interface CourierDto {
  carrier: string
  tracking_number: string | null
  /** When the courier collects at the vault (ISO). */
  collection_at: string
  agent_name: string | null
  status: 'booked' | 'handed_over'
  handed_over_at: string | null
  seal_number: string | null
}

/** A day her courier can collect (E46): the vault's opening and closing that day. */
export interface OpenDayDto {
  /** "2026-11-19", in the vault's timezone. */
  date: string
  opens_at: string
  closes_at: string
}

/** Where and when her courier collects (backend E46); paid orders with her own courier. */
export interface HandOverDto {
  vault: string
  place: string
  /** Null until the owners set the vault's street address. */
  address: string[] | null
  /** "America/Chicago": the hours and days are in it. */
  timezone: string
  /** "Mon–Fri 10:00–18:00, Sat 10:00–14:00"; empty when any time is fine. */
  hours: string
  open_days: OpenDayDto[]
}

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
  delivery_choice: 'buyer_courier' | 'keep_in_vault' | 'collect_in_person' | 'seller_ships'
  /** A seller's bag (E75): she sends it by then, or the order is refunded. */
  ship_by?: string | null
  /** The seller's parcel, once sent (E75). */
  seller_shipment?: {
    carrier: string
    tracking_number: string
    tracking_url: string | null
    sent_at: string | null
  } | null
  acquisition_source: AcquisitionSource | '' | null
  bring_in_deadline: string | null
  return_window_ends_at: string | null
  buyer_confirmation_required: boolean
  cancel_reason: string
  timeline: { status: OrderStatusDto; at: string }[]
  created_at: string
  /** When the pieces reached her (her tap, staff from tracking, or the hand-over). E34. */
  delivered_at?: string | null
  /** When the sale became final. E34. */
  completed_at?: string | null
  /** Only with buyer_courier; null otherwise. E34. */
  courier?: CourierDto | null
  /** Paid, with her own courier: the vault, its hours and the next open days. E46. */
  hand_over?: HandOverDto | null
  /** Only when collecting in person. E34. */
  collection?: CollectionDto | null
  return_request?: ReturnRequestDto | null
  /** Every refund, oldest first; [] when none. Buyer only. E33. */
  refunds?: RefundDto[]
  /** Sent refunds added up. E33. */
  refunded?: Money | null
}

export interface NewOrderDto {
  /** Every piece in the bag, in the order shown (1 to 10, each once). Never send a price. */
  listing_ids: string[]
  payment_option: 'pay_in_full'
  /** One of `GET /api/v1/delivery-choices/` (backend E37). */
  delivery_choice: DeliveryCode
  /** Needed when the choice says `needs_address` (her own courier); left out otherwise. */
  shipping_address_id?: string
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

/** Her "It arrived" button, only while the order is `shipped`. Answers the whole order. */
export function confirmDelivery(id: string) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/confirm-delivery/`, {
    method: 'POST',
  })
}

export type NewReturnDto =
  | { reason: 'changed_mind'; not_worn: true; tag_attached: true; all_included: true }
  | { reason: 'not_as_described'; note: string }

/**
 * Asks for a return of the whole order, while it is `delivered` and inside its 12 hours.
 * Answers the whole order (201, status `return_requested`).
 */
export function requestReturn(id: string, body: NewReturnDto) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/returns/`, {
    method: 'POST',
    body,
  })
}

/** Books (or changes) when she will collect at the vault, and who will. Answers the whole order. */
export function bookCollection(
  id: string,
  booking: { collection_at: string; collector_name: string },
) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/collection/`, {
    method: 'PUT',
    body: booking,
  })
}

/** What she tells us about her courier (PUT /api/v1/orders/{id}/courier/, E31/E46). */
export interface CourierBookingDto {
  carrier: string
  /** ISO time inside the vault's hand-over hours (else 422 collection_outside_hours). */
  collection_at: string
  tracking_number: string
  agent_name: string
}

/** Books (or changes) her courier; the API emails her a copy. Answers the whole order. */
export function bookCourier(id: string, booking: CourierBookingDto) {
  return apiRequest<OrderDto>(`/api/v1/orders/${encodeURIComponent(id)}/courier/`, {
    method: 'PUT',
    body: booking,
  })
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
