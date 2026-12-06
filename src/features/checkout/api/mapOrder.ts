import type { SessionUser } from '@/features/account'
import { toProduct, type ListingDto, type Product } from '@/features/catalog'
import { fromMoney } from '@/shared/api'
import type { Order, OrderStatus } from '../types'
import type { OrderDto, OrderItemDto, OrderStatusDto } from './ordersApi'

const statuses: Partial<Record<OrderStatusDto, OrderStatus>> = {
  pending_payment: 'pending_payment',
  paid: 'paid',
  shipped: 'shipped',
  delivered: 'delivered',
  return_requested: 'return_requested',
  returned: 'returned',
  completed: 'completed',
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
    deliveredAt: order.delivered_at ?? null,
    returnWindowEndsAt: order.return_window_ends_at,
    completedAt: order.completed_at ?? null,
    // The courier is only hers to read when she sends her own.
    courier:
      order.delivery_choice === 'buyer_courier' && order.courier
        ? { carrier: order.courier.carrier, trackingNumber: order.courier.tracking_number }
        : null,
    collection:
      order.delivery_choice === 'collect_in_person' && order.collection
        ? {
            vault: order.collection.vault,
            address: order.collection.address,
            hours: order.collection.hours,
            status: order.collection.status,
            collectionAt: order.collection.collection_at,
            collectorName: order.collection.collector_name,
          }
        : null,
    returnRequest: order.return_request
      ? {
          reference: order.return_request.reference,
          reason: order.return_request.reason,
          reasonLabel: order.return_request.reason_label,
          status: order.return_request.status,
          note: order.return_request.note,
          message: order.return_request.message,
          sendTo: order.return_request.send_to,
          requestedAt: order.return_request.requested_at,
        }
      : null,
    refunds: (order.refunds ?? []).map((refund) => ({
      id: refund.id,
      amount: fromMoney(refund.amount),
      status: refund.status,
      reasonLabel: refund.reason_label,
      listingIds: refund.listing_ids,
      createdAt: refund.created_at,
    })),
    refunded: order.refunded ? fromMoney(order.refunded) : 0,
    timeline: order.timeline,
  }
}
