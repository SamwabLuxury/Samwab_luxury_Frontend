import type { Order, Refund, ReturnRequest } from '../types'

/** Each step of an order's timeline, in words. */
const steps: Record<string, string> = {
  pending_payment: 'Order placed',
  paid: 'Paid',
  shipped: 'Handed to your courier',
  delivered: 'Delivered',
  return_requested: 'Return asked for',
  returned: 'Back at the vault',
  completed: 'Sale final',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export function timelineLabel(status: string): string {
  return steps[status] ?? status.replace(/_/g, ' ').replace(/^./, (first) => first.toUpperCase())
}

const refundStates: Record<Refund['status'], string> = {
  pending: 'On its way to your card',
  sent: 'Sent',
  failed: 'Not sent yet; we’ll try again',
}

export function refundStateLabel(status: Refund['status']): string {
  return refundStates[status]
}

/** What to say about her return, by its state. */
export function returnHeadline(request: ReturnRequest): string {
  switch (request.status) {
    case 'claim_sent':
      return 'We’re looking at your claim.'
    case 'started':
      return 'Send it back with your courier.'
    case 'declined':
      return 'The sale stands.'
    case 'checked':
      return 'Back at the vault; your refund follows.'
  }
}

/** The order's pieces a refund was for (listing ids). */
export function refundedListingIds(order: Order): ReadonlySet<string> {
  return new Set((order.refunds ?? []).flatMap((refund) => refund.listingIds))
}
