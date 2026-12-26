import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { setPlaceholderSales } from './api/placeholderSales'
import { apiSales, toSale, type SaleDto } from './api/salesApi'

async function signIn() {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  return router
}

afterEach(() => {
  setPlaceholderSales(null)
  vi.restoreAllMocks()
})

describe('Ship it (F40, backend E75)', () => {
  it('the desk asks her to send a sold bag first, and links to Ship it', async () => {
    const router = await signIn()
    void router.navigate('/sell')

    expect(await screen.findByText(/Needs you · send Constance 24/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ship it' })).toHaveAttribute(
      'href',
      '/sell/sales/s-constance',
    )
  })

  it('shows where it goes as a parcel label, then the three steps', async () => {
    const router = await signIn()
    void router.navigate('/sell/sales/s-constance')

    expect(await screen.findByRole('heading', { level: 1, name: /^Send it by / })).toBeVisible()
    const label = screen.getByRole('complementary', { name: 'Send it to' })
    expect(within(label).getByText('1200 N Lake Shore Dr')).toBeVisible()
    expect(within(label).getByText('Chicago, IL 60610')).toBeVisible()
    expect(screen.getByText('Declare its full value when you book.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'UPS' })).toHaveAttribute('href', 'https://www.ups.com')
    expect(screen.getByText(/11:59 pm Chicago time/)).toBeVisible()
    expect(screen.getByText(/Samwab is not responsible for the courier’s service/)).toBeVisible()
  })

  it('asks for the courier, then records it sent with tracking', async () => {
    const router = await signIn()
    void router.navigate('/sell/sales/s-constance')
    await screen.findByRole('heading', { level: 1, name: /^Send it by / })

    await userEvent.click(screen.getByRole('button', { name: 'I’ve sent it' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Choose the courier you booked.')

    await userEvent.selectOptions(screen.getByLabelText('Courier'), 'ups')
    await userEvent.type(screen.getByLabelText('Tracking number'), '12')
    await userEvent.click(screen.getByRole('button', { name: 'I’ve sent it' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/Type the tracking number/)

    await userEvent.clear(screen.getByLabelText('Tracking number'))
    await userEvent.type(screen.getByLabelText('Tracking number'), '1z 999 aa1 0123456784')
    await userEvent.click(screen.getByRole('button', { name: 'I’ve sent it' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'It’s on its way.' })).toBeVisible()
    expect(screen.getByText('1Z999AA10123456784')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Track it' })).toHaveAttribute(
      'href',
      'https://www.ups.com/track?tracknum=1Z999AA10123456784',
    )
  })

  it('another courier needs its name', async () => {
    const router = await signIn()
    void router.navigate('/sell/sales/s-constance')
    await screen.findByRole('heading', { level: 1, name: /^Send it by / })

    await userEvent.selectOptions(screen.getByLabelText('Courier'), 'other')
    expect(screen.getByLabelText('Courier’s name')).toBeVisible()
  })

  it('once delivered she no longer sees the address', async () => {
    setPlaceholderSales([
      {
        id: 's-1',
        orderNumber: '2612-0050',
        state: 'delivered',
        title: 'Lady Dior',
        photoUrl: '',
        soldAt: null,
        shipBy: null,
        youReceive: 3675,
        shipTo: null,
        shipment: {
          carrier: 'FedEx',
          trackingNumber: '123456789012',
          trackingUrl: null,
          sentAt: null,
        },
        deliveredAt: '2026-12-30T12:00:00Z',
      },
    ])
    const router = await signIn()
    void router.navigate('/sell/sales/s-1')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'The buyer has it.' }),
    ).toBeVisible()
    expect(screen.queryByRole('complementary', { name: 'Send it to' })).toBeNull()
  })

  it('reads the API’s sale and posts the courier', async () => {
    const dto: SaleDto = {
      id: 'o-1',
      order_number: '2612-0042',
      state: 'to_send',
      title: 'Constance 24',
      photo_url: '',
      sold_at: '2026-12-28T15:00:00Z',
      ship_by: '2026-12-31T23:59:59-06:00',
      you_receive: { amount: 735_000, currency: 'USD' },
      ship_to: {
        recipient_name: 'Ada',
        line1: '1 Main St',
        line2: '',
        city: 'Chicago',
        region: 'IL',
        postal_code: '60610',
        country: 'US',
      },
      shipment: null,
      delivered_at: null,
    }
    expect(toSale(dto)).toMatchObject({
      youReceive: 7350,
      shipTo: { recipientName: 'Ada', postalCode: '60610' },
    })
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(JSON.stringify({ ...dto, state: 'sent' }), { status: 200 }))
    const sent = await apiSales.markSent('o-1', { carrier: 'usps', trackingNumber: '9400111899' })
    expect(sent.state).toBe('sent')
    const [, init] = fetch.mock.calls.find(([called]) =>
      String(called).includes('/api/v1/sell/sales/o-1/sent/'),
    )!
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({
      carrier: 'usps',
      carrier_name: '',
      tracking_number: '9400111899',
    })
  })
})
