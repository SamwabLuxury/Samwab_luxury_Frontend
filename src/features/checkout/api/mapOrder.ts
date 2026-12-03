import type { SessionUser } from '@/features/account'
import { toProduct, type ListingDto, type Product } from '@/features/catalog'
import { fromMoney } from '@/shared/api'
import type { Order, OrderStatus } from '../types'
import type { OrderDto, OrderItemDto, OrderStatusDto } from './ordersApi'

const statuses: Partial<Record<OrderStatusDto, OrderStatus>> = {
  pending_payment: 'pending_payment',
  paid: 'paid',
  cancelled: 'cancelled',
  refunded: 'refunded',
}

/** An order line as the shop card it was bought from, at the price it was bought for. */
function itemProduct(item: OrderItemDto): Product {
  const listing: ListingDto = {
    id: item.listing_id,
    // Pieces in an order carry the shop card's fields; default the lists in case any is left out.
    piece: {
      ...item.piece,
      media: item.piece.media ?? [],
      lot_record: item.piece.lot_record ?? [],
    },
    fulfilment: item.piece.custody_status === 'in_vault' ? 'from_vault' : 'from_home',
    ask: item.price,
    status: 'live',
    reservable: false,
    reserved_until: null,
    verification_label:
      item.piece.verification_status === 'verified' ? 'verified' : 'verification_pending',
    published_at: null,
    expires_at: null,
  }
  return toProduct(listing)
}

/**
 * The API's order in the app's shape. The order doesn't repeat who bought it or where it goes,
 * so those come from the signed-in member (her default address is the one checkout sends).
 */
export function toOrder(order: OrderDto, buyer: SessionUser | null): Order {
  const tax = fromMoney(order.tax)
  const items = [...order.items].sort((a, b) => a.position - b.position).map(itemProduct)
  const address = buyer?.address ?? { line1: '', city: '', region: '', postcode: '', country: '' }

  return {
    id: order.id,
    number: order.order_number,
    status: statuses[order.status] ?? 'other',
    placedAt: order.paid_at ?? order.created_at,
    paidWith: order.paid_with ?? '',
    payBy: order.pay_by,
    cancelReason: order.cancel_reason,
    customer: {
      name: buyer?.name ?? '',
      firstName: buyer?.firstName ?? '',
      email: buyer?.email ?? '',
      address,
    },
    items,
    delivery: { method: 'courier', address },
    totals: {
      pieces: fromMoney(order.subtotal),
      tax,
      taxLabel: 'Sales tax',
      delivery: 0,
      dueNow: fromMoney(order.total),
    },
  }
}
