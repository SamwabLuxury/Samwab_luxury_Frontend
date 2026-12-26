import type { Product } from '@/features/catalog'
import { addDays, formatShortDate, parseLocalDate } from '@/shared/lib/date'
import type { Order } from '../types'

export interface NextStep {
  when: string
  what: string
}

/** Days from purchase until a partner-held piece has reached Vault 1 and been checked. */
const PARTNER_CHECK_DAYS = 13

/** What happens to one piece of an order, step by step, in the words used on the confirmation. */
export function nextStepsFor(product: Product, order: Order): NextStep[] {
  const placed = parseLocalDate(order.placedAt)
  if (order.deliveryChoice === 'seller_ships') {
    // E75: the seller sends it from her home, with tracking.
    return [
      {
        when: order.shipBy
          ? `By ${formatShortDate(new Date(order.shipBy))}`
          : 'Within 3 working days',
        what: 'The seller sends it to you with tracking. If it isn’t sent in time, full refund.',
      },
      { when: 'When it arrives', what: 'Press “It arrived” on this page.' },
      {
        when: 'After delivery',
        what: '12 hours to ask for a return, whether you’ve changed your mind or it isn’t as described.',
      },
    ]
  }
  const courier = order.delivery.method === 'courier'
  const handOver = courier
    ? 'Your courier collects it from the vault. We film the hand-over.'
    : 'You collect it at the vault. We open the seal with you.'

  if (product.keeper === 'partner') {
    return [
      { when: 'Now', what: 'Our partner sends it to Vault 1. You can follow it in My Vault.' },
      {
        when: 'In 4–6 days',
        what: 'Checked and graded. We message you the result. If it fails, full refund.',
      },
      {
        when: `From ${formatShortDate(addDays(placed, PARTNER_CHECK_DAYS))}`,
        what: courier
          ? 'Ready for your courier after its check.'
          : 'Ready to collect after its check.',
      },
    ]
  }

  const packed = addDays(placed, 1)
  return [
    {
      when: formatShortDate(packed),
      what: 'Packed on camera with a new seal, ready for your courier.',
    },
    { when: `From ${formatShortDate(packed)}`, what: handOver },
    {
      when: 'After delivery',
      what: '12 hours to ask for a return, whether you’ve changed your mind or it isn’t as described.',
    },
  ]
}
