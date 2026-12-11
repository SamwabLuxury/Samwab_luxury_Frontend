import { afterEach, describe, expect, it, vi } from 'vitest'
import { demoUser } from '@/features/account'
import { noteServerDate, resetServerClock } from '@/shared/api'
import { kellyListing } from '@/test/fixtures/listings'
import { formatCountdown, secondsUntil } from '../lib/countdown'
import { refundedListingIds, refundStateLabel, timelineLabel } from '../lib/orderLabels'
import { toOrder } from './mapOrder'
import type { OrderDto } from './ordersApi'

const usd = (amount: number) => ({ amount, currency: 'USD' })

/** The Chicago order from the API reference (section 8, example 5), still waiting for its card. */
const placed: OrderDto = {
  id: '01a236b5-d7a1-7782-b8bd-edaab46f74b4',
  order_number: '2612-0003',
  channel: 'buy_now',
  status: 'pending_payment',
  piece_count: 1,
  items: [
    {
      position: 1,
      listing_id: kellyListing.id,
      kind: 'house_sale',
      piece: kellyListing.piece,
      price: usd(1_450_000),
    },
  ],
  subtotal: usd(1_450_000),
  tax: usd(148_625),
  total: usd(1_598_625),
  reservation_deposit: usd(0),
  amount_due: usd(1_598_625),
  paid_with: null,
  pay_by: '2026-12-02T12:38:36.609237Z',
  reserved_until: null,
  delivery_choice: 'buyer_courier',
  acquisition_source: 'instagram',
  bring_in_deadline: null,
  return_window_ends_at: null,
  buyer_confirmation_required: false,
  cancel_reason: '',
  timeline: [{ status: 'pending_payment', at: '2026-12-02T12:23:36.609924Z' }],
  created_at: '2026-12-02T12:23:36.609924Z',
}

describe('toOrder', () => {
  it('shows the API’s totals, never tax worked out in the browser', () => {
    const order = toOrder(placed, demoUser)
    expect(order).toMatchObject({
      id: placed.id,
      number: '2612-0003',
      status: 'pending_payment',
      paidWith: '',
      payBy: placed.pay_by,
      totals: { pieces: 14_500, tax: 1_486.25, dueNow: 15_986.25, delivery: 0 },
      customer: { email: demoUser.email },
    })
  })

  it('lists each piece at the price it was bought for, in bag order', () => {
    const order = toOrder(
      {
        ...placed,
        items: [
          { ...placed.items[0]!, position: 2, listing_id: 'second' },
          { ...placed.items[0]!, position: 1, listing_id: 'first', price: usd(860_000) },
        ],
      },
      demoUser,
    )
    expect(order.items.map((item) => [item.id, item.price])).toEqual([
      ['first', 8_600],
      ['second', 14_500],
    ])
  })

  it('reads a paid order’s card and keeps unknown statuses apart', () => {
    expect(toOrder({ ...placed, status: 'paid', paid_with: 'Visa' }, demoUser)).toMatchObject({
      status: 'paid',
      paidWith: 'Visa',
    })
    expect(toOrder({ ...placed, status: 'shipped' }, demoUser).status).toBe('shipped')
    expect(toOrder({ ...placed, status: 'reserved' }, demoUser).status).toBe('other')
  })
})

describe('hold countdown', () => {
  it('counts down to pay_by and stops at zero', () => {
    const now = Date.parse('2026-12-02T12:23:36Z')
    expect(secondsUntil('2026-12-02T12:38:36Z', now)).toBe(900)
    expect(formatCountdown(900)).toBe('15:00')
    expect(formatCountdown(65)).toBe('1:05')
    expect(secondsUntil('2026-12-02T12:00:00Z', now)).toBe(0)
  })
})

describe('after payment (builds E33 and E34)', () => {
  const delivered: OrderDto = {
    ...placed,
    status: 'delivered',
    paid_with: 'Visa',
    delivered_at: '2026-12-05T07:01:27Z',
    return_window_ends_at: '2026-12-05T19:01:27Z',
    completed_at: null,
    courier: {
      carrier: 'DHL Express',
      tracking_number: '123',
      collection_at: '2026-12-05T06:30:00Z',
      agent_name: 'Ada Lane',
      status: 'handed_over',
      handed_over_at: '2026-12-05T07:01:27Z',
      seal_number: 'S-1',
    },
    timeline: [
      { status: 'paid', at: '2026-12-05T07:01:26Z' },
      { status: 'shipped', at: '2026-12-05T07:01:27Z' },
      { status: 'delivered', at: '2026-12-05T07:01:27Z' },
    ],
  }

  it('keeps the 12 hours, the courier and the timeline', () => {
    expect(toOrder(delivered, demoUser)).toMatchObject({
      status: 'delivered',
      deliveredAt: '2026-12-05T07:01:27Z',
      returnWindowEndsAt: '2026-12-05T19:01:27Z',
      courier: {
        carrier: 'DHL Express',
        trackingNumber: '123',
        collectionAt: '2026-12-05T06:30:00Z',
        agentName: 'Ada Lane',
        status: 'handed_over',
        handedOverAt: '2026-12-05T07:01:27Z',
        sealNumber: 'S-1',
      },
      returnRequest: null,
      refunds: [],
      refunded: 0,
    })
    expect(toOrder(delivered, demoUser).timeline).toHaveLength(3)
  })

  it('reads the courier only when she sends her own', () => {
    const collecting = toOrder({ ...delivered, delivery_choice: 'collect_in_person' }, demoUser)
    expect(collecting.courier).toBeNull()
  })

  it('maps refunds, what has reached her card, and her return', () => {
    const order = toOrder(
      {
        ...delivered,
        status: 'return_requested',
        refunds: [
          {
            id: 'r1',
            amount: usd(1_250_000),
            status: 'sent',
            reason: 'not_as_described',
            reason_label: 'Not as described',
            listing_ids: [kellyListing.id],
            created_at: '2026-12-04T17:49:48Z',
          },
          {
            id: 'r2',
            amount: usd(5_000),
            status: 'pending',
            reason: 'goodwill',
            reason_label: 'A goodwill gesture',
            listing_ids: [],
            created_at: '2026-12-04T17:49:49Z',
          },
        ],
        refunded: usd(1_250_000),
        return_request: {
          reference: 'R-2612-0001',
          reason: 'changed_mind',
          reason_label: 'I’ve changed my mind',
          status: 'started',
          note: null,
          message: null,
          send_to: ['100 N Michigan Ave', 'Suite 400', 'Chicago, IL 60601'],
          requested_at: '2026-12-05T07:01:27Z',
          decided_at: null,
          checked_at: null,
        },
      },
      demoUser,
    )
    expect(order.refunds?.map((refund) => [refund.amount, refund.status])).toEqual([
      [12_500, 'sent'],
      [50, 'pending'],
    ])
    expect(order.refunded).toBe(12_500)
    expect(refundedListingIds(order).has(kellyListing.id)).toBe(true)
    expect(order.returnRequest).toMatchObject({ reference: 'R-2612-0001', status: 'started' })
  })

  it('names every step and refund state in words', () => {
    expect(timelineLabel('return_requested')).toBe('Return asked for')
    expect(timelineLabel('completed')).toBe('Sale final')
    expect(refundStateLabel('pending')).toBe('On its way to your card')
    expect(refundStateLabel('sent')).toBe('Sent')
  })
})

describe('countdown by the server’s clock', () => {
  afterEach(() => resetServerClock())

  it('shows hours once there is an hour or more', () => {
    expect(formatCountdown(12 * 3600)).toBe('12:00:00')
    expect(formatCountdown(3599)).toBe('59:59')
  })

  it('counts from the server’s time, not the phone’s', () => {
    const phone = Date.parse('2026-12-05T07:00:00Z')
    // The server is five minutes ahead of the phone.
    noteServerDate('Sat, 05 Dec 2026 07:05:00 GMT', phone)
    vi.spyOn(Date, 'now').mockReturnValue(phone)
    expect(secondsUntil('2026-12-05T07:10:00Z')).toBe(300)
    vi.restoreAllMocks()
  })
})
