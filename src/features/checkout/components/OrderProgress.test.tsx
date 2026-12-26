import { render, screen } from '@testing-library/react'
import { MemoryRouter } from '@/test/memoryNavigation'
import { describe, expect, it, vi } from 'vitest'
import { demoUser } from '@/features/account'
import { kellyListing } from '@/test/fixtures/listings'
import { toOrder } from '../api/mapOrder'
import type { OrderDto } from '../api/ordersApi'
import { OrderProgress } from './OrderProgress'

const usd = (amount: number) => ({ amount, currency: 'USD' })
const inHours = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString()

const base: OrderDto = {
  id: 'order-1',
  order_number: '2612-0001',
  channel: 'buy_now',
  status: 'shipped',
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
  tax: usd(0),
  total: usd(1_450_000),
  reservation_deposit: usd(0),
  amount_due: usd(0),
  paid_with: 'Visa',
  pay_by: null,
  reserved_until: null,
  delivery_choice: 'buyer_courier',
  acquisition_source: null,
  bring_in_deadline: null,
  return_window_ends_at: null,
  buyer_confirmation_required: false,
  cancel_reason: '',
  timeline: [{ status: 'shipped', at: '2026-12-05T07:01:27Z' }],
  created_at: '2026-12-05T07:00:00Z',
}

function show(dto: OrderDto) {
  render(
    <MemoryRouter>
      <OrderProgress order={toOrder(dto, demoUser)} reload={vi.fn()} />
    </MemoryRouter>,
  )
}

describe('OrderProgress', () => {
  it('offers "It arrived" while her courier has it', () => {
    show(base)
    expect(screen.getByRole('button', { name: 'It arrived' })).toBeInTheDocument()
    expect(screen.getByText('Handed to your courier')).toBeInTheDocument()
  })

  it('counts down the 12 hours and offers a return while they last', () => {
    show({ ...base, status: 'delivered', return_window_ends_at: inHours(11.5) })
    expect(screen.getByRole('link', { name: 'Ask for a return' })).toHaveAttribute(
      'href',
      '/orders/order-1/return',
    )
    expect(screen.getByText(/^11:(29|30):\d\d$/)).toBeInTheDocument()
  })

  it('hides the return once the 12 hours have passed', () => {
    show({ ...base, status: 'delivered', return_window_ends_at: inHours(-1) })
    expect(screen.queryByRole('link', { name: 'Ask for a return' })).not.toBeInTheDocument()
  })

  it('shows where to send a started return, and its reference', () => {
    show({
      ...base,
      status: 'return_requested',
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
    })
    expect(screen.getByText('Send it back with your courier.')).toBeInTheDocument()
    expect(screen.getByText('Chicago, IL 60601')).toBeInTheDocument()
    expect(screen.getAllByText(/R-2612-0001/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/free/i)).not.toBeInTheDocument()
  })

  it('shows a claim being read, with her note', () => {
    show({
      ...base,
      status: 'return_requested',
      return_request: {
        reference: 'R-2612-0002',
        reason: 'not_as_described',
        reason_label: 'It isn’t as described',
        status: 'claim_sent',
        note: 'The strap has a scratch that is not in the photos.',
        message: null,
        send_to: null,
        requested_at: '2026-12-05T07:01:27Z',
        decided_at: null,
        checked_at: null,
      },
    })
    expect(screen.getByText('We’re looking at your claim.')).toBeInTheDocument()
    expect(
      screen.getByText('The strap has a scratch that is not in the photos.'),
    ).toBeInTheDocument()
  })

  it('a seller’s bag: her deadline while it waits, then her courier and tracking (E75)', () => {
    const shipBy = '2026-12-31T23:59:59-06:00'
    show({ ...base, status: 'paid', delivery_choice: 'seller_ships', ship_by: shipBy })
    expect(screen.getByText(/The seller sends it to you by/)).toBeInTheDocument()
    expect(screen.getByText(/If it isn’t sent in time, you get a full refund/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'It arrived' })).toBeNull()
  })

  it('a seller’s bag on its way links to the courier’s tracking (E75)', () => {
    show({
      ...base,
      delivery_choice: 'seller_ships',
      ship_by: '2026-12-31T23:59:59-06:00',
      seller_shipment: {
        carrier: 'UPS',
        tracking_number: '1Z999AA10123456784',
        tracking_url: 'https://www.ups.com/track?tracknum=1Z999AA10123456784',
        sent_at: '2026-12-29T15:00:00Z',
      },
    })
    expect(screen.getByText('The seller sent it with UPS.')).toBeInTheDocument()
    expect(screen.getByText('1Z999AA10123456784')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Track it with UPS' })).toHaveAttribute(
      'href',
      'https://www.ups.com/track?tracknum=1Z999AA10123456784',
    )
    expect(screen.getByRole('button', { name: 'It arrived' })).toBeInTheDocument()
    expect(screen.queryByText('Your courier has it.')).toBeNull()
  })
})
