import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notFound } from '@/shared/router'
import { renderAt } from '@/test/renderApp'
import { apiOffers } from './api/offersApi'
import { resetPlaceholderOffers } from './api/placeholderOffers'

async function open(path = '/messages/c-lady-dior') {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  void router.navigate(path)
  return router
}

vi.mock('@/shared/router', async (original) => ({
  ...(await original<typeof import('@/shared/router')>()),
  notFound: vi.fn(() => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404')
  }),
}))

const panel = () => screen.findByRole('complementary', { name: 'The offer' })

beforeEach(() => resetPlaceholderOffers())
afterEach(() => vi.restoreAllMocks())

describe('the seller answers an offer (F33)', () => {
  it('shows the offer, Samwab’s fee and what she’d receive, then accepts it', async () => {
    await open()
    expect(await screen.findByRole('heading', { level: 1, name: 'Lady Dior Medium' })).toBeVisible()
    const offer = await panel()
    expect(offer).toHaveTextContent('A buyer offers')
    expect(offer).toHaveTextContent(/Samwab’s fee \(25%\)\s*\$1,100/)
    expect(offer).toHaveTextContent(/You’d receive\s*\$3,300/)
    expect(offer).toHaveTextContent('Declining keeps it listed at $4,900.')

    await userEvent.click(within(offer).getByRole('button', { name: 'Accept $4,400' }))

    expect(await within(offer).findByText(/Reserved for the buyer until/)).toBeVisible()
    expect(within(offer).queryByRole('button', { name: /Accept/ })).toBeNull()
    expect(screen.getByText('You accepted $4,400.')).toBeInTheDocument()
    expect(within(offer).getByRole('link', { name: 'Back to your desk' })).toHaveAttribute(
      'href',
      '/sell',
    )
  })

  it('counters, but never below her lowest price', async () => {
    await open()
    const offer = await panel()
    await userEvent.click(within(offer).getByRole('button', { name: 'Make a counter-offer' }))
    const field = within(offer).getByLabelText('Your counter (USD)')

    await userEvent.type(field, '3,900')
    await userEvent.click(within(offer).getByRole('button', { name: 'Send counter' }))
    expect(await within(offer).findByRole('alert')).toHaveTextContent(
      'That’s below your lowest price.',
    )

    await userEvent.clear(field)
    await userEvent.type(field, '4,600')
    await userEvent.click(within(offer).getByRole('button', { name: 'Send counter' }))

    expect(await within(offer).findByText('You countered')).toBeVisible()
    expect(offer).toHaveTextContent('$4,600')
    expect(offer).toHaveTextContent(/Waiting for the buyer until/)
  })

  it('declines, and the bag stays listed', async () => {
    await open()
    const offer = await panel()
    await userEvent.click(within(offer).getByRole('button', { name: 'Decline' }))
    expect(
      await within(offer).findByText('This offer is declined. It stays listed at $4,900.'),
    ).toBeVisible()
  })
})

describe('the buyer’s side (F33)', () => {
  it('withdraws her own offer', async () => {
    resetPlaceholderOffers('buyer')
    await open()
    const offer = await panel()
    expect(offer).toHaveTextContent('You offered')
    expect(offer).not.toHaveTextContent('You’d receive')
    expect(offer).not.toHaveTextContent('lowest')

    await userEvent.click(within(offer).getByRole('button', { name: 'Withdraw my offer' }))
    expect(await within(offer).findByText(/This offer is withdrawn/)).toBeVisible()
  })

  it('accepts the seller’s counter and pays it at checkout', async () => {
    resetPlaceholderOffers('buyer', 'seller_counter')
    const router = await open()
    const offer = await panel()
    expect(offer).toHaveTextContent('The seller countered')
    expect(offer).toHaveTextContent(
      'It’s reserved for you at this price for 24 hours. Pay within that time',
    )

    await userEvent.click(within(offer).getByRole('button', { name: 'Accept $4,600' }))
    expect(await within(offer).findByText(/You pay \$4,600 at checkout\./)).toBeVisible()
    await userEvent.click(within(offer).getByRole('button', { name: 'Pay $4,600' }))

    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/checkout'))
    expect((await screen.findAllByText('Lady Dior Medium')).length).toBeGreaterThan(0)
  })
})

describe('messages (F33)', () => {
  it('sends a message, and keeps contact details from being sent', async () => {
    await open()
    await panel()
    const box = screen.getByLabelText('Message')

    await userEvent.type(box, 'Is the strap included?')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('Is the strap included?')).toBeVisible()
    expect(box).toHaveValue('')

    await userEvent.type(box, 'Call me on 5551234567')
    await userEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText(/This message wasn’t sent\./)).toBeVisible()
  })

  it('isn’t there for anyone else’s conversation', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await open('/messages/someone-elses')
    await vi.waitFor(() => expect(notFound).toHaveBeenCalled())
  })
})

describe('the offers API (E44)', () => {
  it('calls the conversation and answer endpoints', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () =>
        new Response(JSON.stringify({ id: 'c-1' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    )
    await apiOffers.conversation('c-1')
    await apiOffers.counter('o-1', 460000)
    await apiOffers.accept('o-1')
    const calls = fetchSpy.mock.calls.map(([url, init]) => [
      String(url).replace(/^https?:\/\/[^/]+/, ''),
      init?.method ?? 'GET',
      init?.body ? String(init.body) : '',
    ])
    expect(calls[0]).toEqual(['/api/v1/conversations/c-1/messages/', 'GET', ''])
    expect(calls).toContainEqual([
      '/api/v1/offers/o-1/counter/',
      'POST',
      JSON.stringify({ amount_minor: 460000 }),
    ])
    expect(calls).toContainEqual(['/api/v1/offers/o-1/accept/', 'POST', ''])
  })
})
