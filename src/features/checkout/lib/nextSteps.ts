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
  const handOver = 'Your courier collects it in Illinois, USA. We film the hand-over.'
  const afterDelivery: NextStep = {
    when: 'After delivery',
    what: '24 hours to change your mind, or to tell us it is not as described.',
  }

  if (product.passported === false) {
    return [
      {
        when: 'Now',
        what: 'We get it ready for your courier.',
      },
      {
        when: 'When ready',
        what: 'We message you the pickup address. Your courier collects it in Illinois, USA.',
      },
      afterDelivery,
    ]
  }

  if (product.keeper === 'partner') {
    return [
      { when: 'Now', what: 'Our partner sends it to Vault 1. You can follow it in My Vault.' },
      {
        when: 'In 4–6 days',
        what: 'Checked and graded. We message you the result. If it fails, full refund.',
      },
      {
        when: `From ${formatShortDate(addDays(placed, PARTNER_CHECK_DAYS))}`,
        what: 'Ready for your courier after its check.',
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
    afterDelivery,
  ]
}
