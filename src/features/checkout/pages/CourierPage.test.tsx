import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from '@/test/memoryNavigation'
import { seedOrders } from '../data/orders.mock'
import type { CourierBooking, HandOver } from '../types'
import { CourierScreen } from './CourierPage'

const order = seedOrders[0]!
// Thursday 19 Nov 2026, 15:20 in Chicago.
const now = new Date('2026-11-19T21:20:00Z')
const handOver: HandOver = {
  vault: 'Vault 1',
  place: 'Illinois',
  address: null,
  timezone: 'America/Chicago',
  hours: 'Mon–Fri 10:00–18:00, Sat 10:00–14:00',
  openDays: [
    { date: '2026-11-19', opensAt: '2026-11-19T16:00:00Z', closesAt: '2026-11-20T00:00:00Z' },
    { date: '2026-11-20', opensAt: '2026-11-20T16:00:00Z', closesAt: '2026-11-21T00:00:00Z' },
    { date: '2026-11-21', opensAt: '2026-11-21T16:00:00Z', closesAt: '2026-11-21T20:00:00Z' },
  ],
}
const booked: CourierBooking = {
  carrier: 'FedEx',
  trackingNumber: '7781 2290 4410',
  collectionAt: '2026-11-20T20:00:00Z',
  agentName: 'Ada Lane',
  status: 'booked',
  handedOverAt: null,
  sealNumber: '',
}

function show(courier: CourierBooking | null, onSave = vi.fn(async () => {})) {
  render(
    <MemoryRouter>
      <CourierScreen
        order={order}
        handOver={handOver}
        courier={courier}
        saved={false}
        onSave={onSave}
        now={now}
      />
    </MemoryRouter>,
  )
  return onSave
}

describe('Book your courier', () => {
  it('asks for the courier, with the vault and its hours beside it', () => {
    show(null)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Has your courier been booked?',
    )
    const card = screen.getByRole('complementary', { name: 'Your order and the vault' })
    expect(within(card).getByText('Vault 1, Illinois')).toBeInTheDocument()
    expect(within(card).getByText('Closed')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'FedEx' })).toBeInTheDocument()
  })

  it('shows what is missing, and the vault’s hours for a late time', async () => {
    const user = userEvent.setup()
    const onSave = show(null)
    await user.click(screen.getByRole('button', { name: 'Save booking' }))
    expect(screen.getByText(/Choose a courier/)).toBeInTheDocument()
    expect(screen.getByText('Choose the day your courier comes.')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'FedEx' }))
    await user.click(screen.getByRole('radio', { name: /19/ }))
    await user.type(screen.getByLabelText(/Time/), '19:00')
    await user.click(screen.getByRole('button', { name: 'Save booking' }))
    expect(screen.getByText(/Today the vault hands over until 18:00/)).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('saves the pickup in Chicago time', async () => {
    const user = userEvent.setup()
    const onSave = show(null)
    await user.click(screen.getByRole('radio', { name: 'UPS' }))
    await user.click(screen.getByRole('radio', { name: /20/ }))
    await user.type(screen.getByLabelText(/Time/), '14:00')
    await user.type(screen.getByLabelText(/Full name/), '  Ada   Lane ')
    await user.click(screen.getByRole('button', { name: 'Save booking' }))
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        carrier: 'UPS',
        collectionAt: '2026-11-20T20:00:00.000Z',
        agentName: 'Ada Lane',
      }),
    )
  })

  it('shows the booking, and lets her change it', async () => {
    const user = userEvent.setup()
    show(booked)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Your courier is booked.')
    expect(screen.getByText('Fri 20 Nov, 14:00')).toBeInTheDocument()
    expect(screen.getByText(/12-hour window/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Change' }))
    expect(screen.getByRole('radio', { name: 'FedEx' })).toBeChecked()
    expect(screen.getByLabelText(/Time/)).toHaveValue('14:00')
  })

  it('shows the hand-over with the seal and a tracking link', () => {
    show({
      ...booked,
      status: 'handed_over',
      handedOverAt: '2026-11-20T20:05:00Z',
      sealNumber: 'SW-0042',
    })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Handed over to your courier.',
    )
    expect(screen.getByRole('link', { name: /Track with FedEx/ })).toHaveAttribute(
      'href',
      expect.stringContaining('fedex.com'),
    )
    expect(screen.getAllByText(/SW-0042/).length).toBeGreaterThan(0)
    expect(screen.getByText('Change your mind within 12 hours of delivery.')).toBeInTheDocument()
    expect(screen.queryByText(/14 days/)).not.toBeInTheDocument()
  })
})
