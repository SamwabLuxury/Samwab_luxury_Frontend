import type { Product } from '@/features/catalog'
import { addDays, formatShortDate, parseLocalDate } from '@/shared/lib/date'
import type { ProgressStep } from '@/shared/ui'
import type { Order } from '../types'

export interface PieceTracking {
  status: string
  collect: string
  lastUpdate: string
  steps: ProgressStep[]
}

const dayMonth = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/** Where one piece of an order is, for the guest tracking page. */
export function trackPiece(product: Product, order: Order): PieceTracking {
  const placed = parseLocalDate(order.placedAt)

  if (product.passported === false) {
    return {
      status: 'Being prepared',
      collect: 'In Illinois, USA · we’ll message you when',
      lastUpdate: `${dayMonth(placed)} · paid`,
      steps: [
        { id: 'paid', label: 'Paid', caption: dayMonth(placed), state: 'done' },
        { id: 'prepared', label: 'Prepared', caption: 'Now', state: 'current' },
        { id: 'ready', label: 'Ready to collect', caption: 'Illinois, USA', state: 'upcoming' },
        { id: 'collected', label: 'Collected', caption: 'By your courier', state: 'upcoming' },
      ],
    }
  }

  if (product.keeper === 'partner') {
    const from = addDays(placed, 13)
    const to = addDays(placed, 15)
    return {
      status: 'On its way to Vault 1',
      collect: `Around ${from.getDate()}–${dayMonth(to)}`,
      lastUpdate: `${dayMonth(placed)} · seller is sending it in`,
      steps: [
        { id: 'paid', label: 'Paid', caption: dayMonth(placed), state: 'done' },
        { id: 'vault', label: 'To Vault 1', caption: 'Seller sends it', state: 'current' },
        { id: 'checked', label: 'Checked', caption: '4–6 days', state: 'upcoming' },
        { id: 'packed', label: 'Packed for you', caption: 'Next', state: 'upcoming' },
        { id: 'collected', label: 'Collected', caption: 'Next', state: 'upcoming' },
      ],
    }
  }

  const packed = addDays(placed, 1)
  return {
    status: 'Ready to collect',
    collect: `From ${formatShortDate(packed)}`,
    lastUpdate: `${formatShortDate(packed)} · packed and sealed on camera`,
    steps: [
      { id: 'paid', label: 'Paid', caption: dayMonth(placed), state: 'done' },
      { id: 'packed', label: 'Packed on camera', caption: dayMonth(packed), state: 'done' },
      { id: 'ready', label: 'Ready to collect', caption: dayMonth(packed), state: 'current' },
      { id: 'collected', label: 'Collected', caption: 'By your courier', state: 'upcoming' },
    ],
  }
}
