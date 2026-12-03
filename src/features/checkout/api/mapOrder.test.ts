import { describe, expect, it } from 'vitest'
import { demoUser } from '@/features/account'
import { kellyListing } from '@/test/fixtures/listings'
import { formatCountdown, secondsUntil } from '../lib/countdown'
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
    expect(toOrder({ ...placed, status: 'shipped' }, demoUser).status).toBe('other')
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
