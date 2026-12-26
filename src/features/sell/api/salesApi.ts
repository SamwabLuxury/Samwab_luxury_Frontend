/**
 * Her sold bags that she sends herself (F40, backend E75 "Ship it"): what each needs, the
 * deadline, where it goes while it still has to reach the buyer, and marking it sent.
 * `GET /api/v1/sell/sales/`, `GET …/{id}/`, `POST …/{id}/sent/`; sample data in placeholder mode.
 */
import { apiRequest, fromMoney, type Money } from '@/shared/api'

export type SaleState = 'to_send' | 'sent' | 'delivered' | 'done' | 'cancelled'
export type Carrier = 'ups' | 'fedex' | 'usps' | 'other'

export interface ShipTo {
  recipientName: string
  line1: string
  line2: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface SaleShipment {
  carrier: string
  trackingNumber: string
  trackingUrl: string | null
  sentAt: string | null
}

export interface Sale {
  id: string
  orderNumber: string
  state: SaleState
  title: string
  photoUrl: string
  soldAt: string | null
  shipBy: string | null
  /** Whole dollars, after Samwab's fee. */
  youReceive: number
  /** Only while it is to send or on its way. */
  shipTo: ShipTo | null
  shipment: SaleShipment | null
  deliveredAt: string | null
}

export interface MarkSent {
  carrier: Carrier
  carrierName?: string
  trackingNumber: string
}

export interface SalesService {
  list(signal?: AbortSignal): Promise<Sale[]>
  get(id: string, signal?: AbortSignal): Promise<Sale>
  markSent(id: string, sent: MarkSent): Promise<Sale>
}

export interface SaleDto {
  id: string
  order_number: string
  state: SaleState
  title: string
  photo_url: string
  sold_at: string | null
  ship_by: string | null
  you_receive: Money
  ship_to: {
    recipient_name: string
    line1: string
    line2: string
    city: string
    region: string
    postal_code: string
    country: string
  } | null
  shipment: {
    carrier: string
    tracking_number: string
    tracking_url: string | null
    sent_at: string | null
  } | null
  delivered_at: string | null
}

export function toSale(dto: SaleDto): Sale {
  return {
    id: dto.id,
    orderNumber: dto.order_number,
    state: dto.state,
    title: dto.title,
    photoUrl: dto.photo_url,
    soldAt: dto.sold_at,
    shipBy: dto.ship_by,
    youReceive: fromMoney(dto.you_receive),
    shipTo: dto.ship_to
      ? {
          recipientName: dto.ship_to.recipient_name,
          line1: dto.ship_to.line1,
          line2: dto.ship_to.line2,
          city: dto.ship_to.city,
          region: dto.ship_to.region,
          postalCode: dto.ship_to.postal_code,
          country: dto.ship_to.country,
        }
      : null,
    shipment: dto.shipment
      ? {
          carrier: dto.shipment.carrier,
          trackingNumber: dto.shipment.tracking_number,
          trackingUrl: dto.shipment.tracking_url,
          sentAt: dto.shipment.sent_at,
        }
      : null,
    deliveredAt: dto.delivered_at,
  }
}

const base = '/api/v1/sell/sales/'

export const apiSales: SalesService = {
  async list(signal) {
    const found = await apiRequest<SaleDto[]>(base, signal ? { signal } : {})
    return found.map(toSale)
  },
  async get(id, signal) {
    const found = await apiRequest<SaleDto>(
      `${base}${encodeURIComponent(id)}/`,
      signal ? { signal } : {},
    )
    return toSale(found)
  },
  async markSent(id, sent) {
    const found = await apiRequest<SaleDto>(`${base}${encodeURIComponent(id)}/sent/`, {
      method: 'POST',
      body: {
        carrier: sent.carrier,
        carrier_name: sent.carrierName ?? '',
        tracking_number: sent.trackingNumber,
      },
    })
    return toSale(found)
  },
}
