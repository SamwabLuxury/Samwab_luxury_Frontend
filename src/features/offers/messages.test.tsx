import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { atAgreedPrices } from '@/features/bag'
import { findProduct } from '@/features/catalog'
import { renderAt } from '@/test/renderApp'
import type { ConversationDto } from './api/offersApi'
import { resetPlaceholderOffers, settlePlaceholderOffer } from './api/placeholderOffers'
import { acceptedOffers } from './lib/accepted'
import { describeConversation } from './lib/describe'

const PIECE = '/piece/lady-dior-medium'

async function signedIn() {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  return router
}

async function go(router: Awaited<ReturnType<typeof signedIn>>, path: string) {
  void router.navigate(path)
  await screen.findAllByRole('heading', { level: 1 })
}

/** Signed in, with an offer of $3,900 on the $4,200 Lady Dior that the seller accepted. */
async function withAcceptedOffer() {
  const router = await signedIn()
  await go(router, PIECE)
  await screen.findByRole('heading', { level: 1, name: /Lady Dior Medium/ })
  await userEvent.click(screen.getAllByRole('button', { name: /^(Make an offer|Offer)$/ })[0]!)
  const sheet = await screen.findByRole('dialog', { name: 'Make an offer' })
  await userEvent.type(within(sheet).getByLabelText('Or your own amount (USD)'), '3,900')
  await userEvent.click(within(sheet).getByRole('button', { name: /^Send offer of/ }))
  const sent = await screen.findByRole('dialog', { name: 'Offer sent' })
  await userEvent.click(within(sent).getByRole('button', { name: 'Done' }))
  settlePlaceholderOffer('lady-dior-medium', 'accepted')
  return router
}

beforeEach(() => resetPlaceholderOffers())

describe('an accepted offer is the price everywhere she pays (F35)', () => {
  it('checkout shows the agreed price, from the first look', async () => {
    const router = await withAcceptedOffer()
    await go(router, '/shop')
    await go(router, PIECE)
    await userEvent.click(await screen.findByRole('button', { name: 'Pay now' }))
    expect(router.state.location.pathname).toBe('/checkout')

    const note = await screen.findByText(/Your accepted offer\./)
    expect(note).toHaveTextContent('Your accepted offer. Listed at $4,200.')
    const line = note.closest('li')!
    expect(line).toHaveTextContent('Lady Dior Medium')
    expect(line).toHaveTextContent('3,900')
    expect(line.textContent).not.toMatch(/4,200(?!\.)/)
  })

  it('so does the bag', async () => {
    const router = await withAcceptedOffer()
    await go(router, '/shop')
    await go(router, PIECE)
    await userEvent.click(await screen.findByRole('button', { name: 'Pay now' }))
    await go(router, '/bag')

    expect(await screen.findByText('Your accepted offer.', { exact: false })).toHaveTextContent(
      'Your accepted offer. Listed at $4,200.',
    )
  })
})

describe('Your offers (/messages, F35)', () => {
  it('is in the account menu, and lists hers with what waits for her first', async () => {
    const router = await withAcceptedOffer()
    await userEvent.click(screen.getByRole('button', { name: /^Account menu for/ }))
    await userEvent.click(await screen.findByRole('link', { name: 'Offers and messages' }))
    expect(router.state.location.pathname).toBe('/messages')

    expect(await screen.findByRole('heading', { level: 1, name: 'Your offers' })).toBeVisible()
    expect(screen.getByText('2 offers wait for you.')).toBeVisible()
    const rows = within(screen.getByRole('list', { name: 'Your offers' })).getAllByRole('link')
    expect(rows).toHaveLength(2)
    // Hers to pay, and a buyer's offer on the sample seller's bag to answer.
    expect(
      rows.some((row) =>
        /Your offer.*\$3,900.*Needs you\. Accepted\. Pay by/.test(row.textContent ?? ''),
      ),
    ).toBe(true)
    expect(
      rows.some((row) => /An offer on your bag.*Needs you\. Answer by/.test(row.textContent ?? '')),
    ).toBe(true)

    await userEvent.click(rows.find((row) => /Your offer/.test(row.textContent ?? ''))!)
    expect(router.state.location.pathname).toBe('/messages/c-lady-dior-medium')
  })

  it('is linked from My Vault too (phones have no account menu)', async () => {
    const router = await signedIn()
    await go(router, '/my-vault')
    await userEvent.click(await screen.findByRole('link', { name: 'Offers and messages' }))
    expect(router.state.location.pathname).toBe('/messages')
  })

  it('asks a visitor to sign in', async () => {
    renderAt('/messages')
    expect(await screen.findByRole('dialog', { name: 'Sign in' })).toBeVisible()
  })
})

const NOW = Date.parse('2026-12-22T12:00:00Z')
const LATER = '2026-12-23T12:00:00Z'
const EARLIER = '2026-12-22T11:00:00Z'
const usd = (amount: number) => ({ amount, currency: 'USD' })

function conversation(over: Partial<ConversationDto>): ConversationDto {
  return {
    id: 'c1',
    role: 'buyer',
    listing: { id: 'l1', title: 'Kelly 28', ask: usd(1_420_000), photo_url: '' },
    latest_offer: null,
    reservation: null,
    updated_at: EARLIER,
    messages: [],
    ...over,
  }
}

describe('accepted offers', () => {
  it('keeps only hers, as the buyer, while she can still pay', () => {
    const mine = conversation({
      reservation: { amount: usd(1_390_000), pay_by: LATER, for_me: true },
    })
    const lapsed = conversation({
      id: 'c2',
      listing: { ...mine.listing, id: 'l2' },
      reservation: { amount: usd(1_000_000), pay_by: EARLIER, for_me: true },
    })
    const asSeller = conversation({
      id: 'c3',
      role: 'seller',
      listing: { ...mine.listing, id: 'l3' },
      reservation: { amount: usd(1_000_000), pay_by: LATER, for_me: false },
    })
    const found = acceptedOffers([mine, lapsed, asSeller], NOW)
    expect([...found.entries()]).toEqual([
      ['l1', { price: 13_900, payBy: LATER, conversationId: 'c1' }],
    ])
  })

  it('prices the bag at them and remembers the listed price', () => {
    const piece = findProduct('lady-dior-medium')!
    const priced = atAgreedPrices([piece], new Map([[piece.id, { price: 3_900 }]]))
    expect(priced.items[0]!.price).toBe(3_900)
    expect(priced.listedAt.get(piece.id)).toBe(piece.price)
    expect(priced.subtotal).toBe(3_900)
    expect(atAgreedPrices([piece], undefined).listedAt.size).toBe(0)
  })

  it('says where each offer stands', () => {
    const open = {
      id: 'o1',
      from_party: 'buyer' as const,
      mine: true,
      amount: usd(1_390_000),
      status: 'open' as const,
      expires_at: LATER,
      can_accept: false,
      can_counter: false,
      can_decline: false,
      can_withdraw: true,
      you_receive: null,
    }
    expect(describeConversation(conversation({ latest_offer: open }), NOW)).toMatchObject({
      status: expect.stringMatching(/^Waiting for the seller\. They answer by /),
      needsYou: false,
    })
    expect(
      describeConversation(
        conversation({ role: 'seller', latest_offer: { ...open, mine: false, can_accept: true } }),
        NOW,
      ),
    ).toMatchObject({ status: expect.stringMatching(/^Answer by /), needsYou: true })
    expect(
      describeConversation(conversation({ latest_offer: { ...open, status: 'expired' } }), NOW)
        .status,
    ).toBe('Closed. No answer in time.')
    expect(describeConversation(conversation({}), NOW).status).toBe('Messages only.')
  })
})
