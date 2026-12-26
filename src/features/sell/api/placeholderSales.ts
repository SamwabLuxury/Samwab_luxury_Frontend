/** Sample sales for placeholder mode (no API): the sold Constance, waiting to be sent. */
import { getProduct } from '@/features/catalog'
import { ApiError } from '@/shared/api'
import type { MarkSent, Sale, SalesService } from './salesApi'

const NAMES: Record<string, string> = { ups: 'UPS', fedex: 'FedEx', usps: 'USPS' }
const TRACK: Record<string, string> = {
  ups: 'https://www.ups.com/track?tracknum=',
  fedex: 'https://www.fedex.com/fedextrack/?trknbr=',
  usps: 'https://tools.usps.com/go/TrackConfirmAction?tLabels=',
}

function sample(): Sale[] {
  const constance = getProduct('constance-24-etoupe')
  const inTwoDays = new Date(Date.now() + 2 * 86_400_000)
  inTwoDays.setHours(23, 59, 0, 0)
  return [
    {
      id: 's-constance',
      orderNumber: '2612-0042',
      state: 'to_send',
      title: constance.name,
      photoUrl: constance.image.src,
      soldAt: new Date(Date.now() - 3_600_000).toISOString(),
      shipBy: inTwoDays.toISOString(),
      youReceive: 7350,
      shipTo: {
        recipientName: 'Amara Bello',
        line1: '1200 N Lake Shore Dr',
        line2: 'Apt 14B',
        city: 'Chicago',
        region: 'IL',
        postalCode: '60610',
        country: 'US',
      },
      shipment: null,
      deliveredAt: null,
    },
  ]
}

let sales: Sale[] | null = null

/** Tests: start from given sales (none: the sample). */
export function setPlaceholderSales(next: Sale[] | null) {
  sales = next
}

function all(): Sale[] {
  sales ??= sample()
  return sales
}

export const placeholderSales: SalesService = {
  async list() {
    return all()
  },
  async get(id) {
    const found = all().find((sale) => sale.id === id)
    if (!found)
      throw new ApiError({ status: 404, code: 'not_found', detail: 'We couldn’t find that sale.' })
    return found
  },
  async markSent(id, sent: MarkSent) {
    const found = await this.get(id)
    const number = sent.trackingNumber.replace(/[\s-]/g, '').toUpperCase()
    if (!/^[A-Z0-9]{6,40}$/.test(number))
      throw new ApiError({
        status: 422,
        code: 'tracking_number_invalid',
        detail: 'Type the tracking number the courier gave you (letters and numbers only).',
      })
    const carrier = NAMES[sent.carrier] ?? (sent.carrierName ?? '').trim()
    const updated: Sale = {
      ...found,
      state: 'sent',
      shipment: {
        carrier,
        trackingNumber: number,
        trackingUrl: TRACK[sent.carrier] ? `${TRACK[sent.carrier]}${number}` : null,
        sentAt: new Date().toISOString(),
      },
    }
    sales = all().map((sale) => (sale.id === id ? updated : sale))
    return updated
  },
}
