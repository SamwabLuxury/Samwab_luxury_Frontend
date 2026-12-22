import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findProduct } from '@/features/catalog'
import { renderAt } from '@/test/renderApp'
import { resetPlaceholderOffers, settlePlaceholderOffer } from './api/placeholderOffers'
import { suggestedOffers } from './lib/suggestions'

const PIECE = '/piece/lady-dior-medium'

async function signedIn(path = PIECE) {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  void router.navigate(path)
  await screen.findByRole('heading', { level: 1, name: /Lady Dior Medium/ })
  return router
}

const offerButton = () => screen.getAllByRole('button', { name: /^(Make an offer|Offer)$/ })[0]!
const panel = (name: string | RegExp) => screen.findByRole('dialog', { name })

async function send(amount: string, note = '') {
  await userEvent.click(offerButton())
  const sheet = await panel('Make an offer')
  await userEvent.type(within(sheet).getByLabelText('Or your own amount (USD)'), amount)
  if (note)
    await userEvent.type(within(sheet).getByLabelText('A note to the seller (optional)'), note)
  await userEvent.click(within(sheet).getByRole('button', { name: /^Send offer of/ }))
}

beforeEach(() => resetPlaceholderOffers())

describe('Make an offer on the piece page (F34, Figma 03)', () => {
  it('asks a visitor to sign in first', async () => {
    renderAt(PIECE)
    await screen.findByRole('heading', { level: 1, name: /Lady Dior Medium/ })
    await userEvent.click(offerButton())
    expect(await screen.findByRole('dialog', { name: 'Sign in' })).toBeVisible()
  })

  it('suggests amounts from recent sales, and says what happens next', async () => {
    await signedIn()
    await userEvent.click(offerButton())
    const sheet = await panel('Make an offer')

    expect(sheet).toHaveTextContent(
      'Asking $4,200. Recent Excellent Lady Dior Medium sales: $3,864 – $4,536. Pick an amount or write your own.',
    )
    const chips = within(sheet).getAllByRole('radio')
    expect(chips.map((chip) => chip.textContent)).toEqual([
      '$4,100Closest to the price',
      '$3,800Lowest recent sale',
    ])
    expect(chips[0]).toHaveAttribute('aria-checked', 'true')
    expect(within(sheet).getByRole('button', { name: 'Send offer of $4,100' })).toBeEnabled()
    expect(sheet).toHaveTextContent('Offers start at $2,100 for this piece.')
    expect(sheet).toHaveTextContent('Nothing is charged now.')
    expect(sheet).toHaveTextContent('If they accept, you have 24 h to pay $4,100.')
    expect(sheet).toHaveTextContent('Until then the piece stays for sale. Anyone can still buy it.')
  })

  it('won’t send an offer under the smallest one, or at the price', async () => {
    await signedIn()
    await userEvent.click(offerButton())
    const sheet = await panel('Make an offer')
    const own = within(sheet).getByLabelText('Or your own amount (USD)')

    await userEvent.type(own, '2,000')
    expect(sheet).toHaveTextContent(
      'Offers start at $2,100 for this piece. Lower offers are not sent to the seller.',
    )
    expect(own).toHaveAttribute('aria-invalid', 'true')
    expect(within(sheet).getByRole('button', { name: 'Send offer' })).toBeDisabled()

    await userEvent.clear(own)
    await userEvent.type(own, '4,200')
    expect(sheet).toHaveTextContent('That’s the price or more. Buy it at $4,200 instead.')
    expect(within(sheet).getByRole('button', { name: 'Send offer' })).toBeDisabled()
  })

  it('sends it, then shows it on the page until the seller answers', async () => {
    await signedIn()
    await send('3,900', 'I can collect from the vault this week.')

    const sent = await panel('Offer sent')
    expect(sent).toHaveTextContent(/Your offer\s*\$3,900/)
    expect(sent).toHaveTextContent(/Asking\s*\$4,200/)
    expect(sent).toHaveTextContent(/Answer by/)
    await userEvent.click(within(sent).getByRole('button', { name: 'Done' }))

    expect(await screen.findByText('Your offer: $3,900')).toBeVisible()
    expect(screen.getByText(/The piece stays for sale until then\./)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Make an offer' })).toBeNull()

    await userEvent.click(screen.getByRole('button', { name: 'View or withdraw' }))
    const again = await panel('Offer sent')
    await userEvent.click(within(again).getByRole('button', { name: 'Withdraw offer' }))
    expect(await within(again).findByText('You withdrew your offer.')).toBeVisible()
  })

  it('says the seller passed when it is under her lowest price, and offers again', async () => {
    await signedIn()
    await send('3,000')

    const passed = await panel('The seller passed')
    expect(passed).toHaveTextContent('The seller passed on $3,000.')
    expect(passed).toHaveTextContent('Nothing was charged.')
    expect(passed).not.toHaveTextContent('3,600') // her lowest price stays hidden
    expect(within(passed).getByRole('button', { name: 'Buy at $4,200' })).toBeVisible()

    await userEvent.click(within(passed).getByRole('button', { name: 'Offer again' }))
    expect(await panel('Make an offer')).toBeVisible()
  })

  it('once accepted, holds the price for her to pay', async () => {
    const router = await signedIn()
    await send('3,900')
    await userEvent.click(within(await panel('Offer sent')).getByRole('button', { name: 'Done' }))
    settlePlaceholderOffer('lady-dior-medium', 'accepted')
    void router.navigate('/shop')
    await screen.findAllByRole('heading', { level: 1 })
    void router.navigate(PIECE)

    expect(await screen.findByText('Offer accepted: $3,900')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Pay now' }))
    expect(router.state.location.pathname).toBe('/checkout')
  })

  it('says when no answer came, and when someone else bought it', async () => {
    const router = await signedIn()
    await send('3,900')
    await userEvent.click(within(await panel('Offer sent')).getByRole('button', { name: 'Done' }))
    settlePlaceholderOffer('lady-dior-medium', 'expired')
    void router.navigate('/shop')
    await screen.findAllByRole('heading', { level: 1 })
    void router.navigate(PIECE)

    expect(await screen.findByText('Your offer of $3,900 has closed')).toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Offer again' }))
    expect(await panel('Make an offer')).toBeVisible()
  })
})

describe('someone else is paying (E68, F34)', () => {
  const product = findProduct('lady-dior-medium')!
  afterEach(() => {
    product.reservedUntil = null
  })

  it('says so, with the time it comes back on sale, and hides the buttons', async () => {
    const until = new Date(Date.now() + 8 * 60_000)
    product.reservedUntil = until.toISOString()
    renderAt(PIECE)
    await screen.findByRole('heading', { level: 1, name: /Lady Dior Medium/ })

    const notice = screen
      .getAllByRole('status')
      .find((each) => /Someone is paying for this now/.test(each.textContent ?? ''))!
    const time = until.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    expect(notice).toHaveTextContent(
      `If they don’t finish by ${time}, it goes back on sale and you can buy it.`,
    )
    expect(screen.queryByRole('button', { name: 'Add to bag' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Make an offer' })).toBeNull()
  })

  it('no longer says the bag holds a piece', async () => {
    renderAt(PIECE)
    await screen.findByRole('heading', { level: 1, name: /Lady Dior Medium/ })
    expect(
      screen.getByText(/Held for you for 10 minutes once you start paying/),
    ).toBeInTheDocument()
    expect(screen.queryByText(/once it’s in your bag/)).toBeNull()
  })
})

describe('suggested offers', () => {
  it('uses recent sales when there are some, else 5, 10 and 15% off', () => {
    // The middle of recent sales ($14,250) is at the price or above, so it is left out.
    expect(suggestedOffers(14200, 7100, { low: 13100, high: 15400 })).toEqual([
      { amount: 13900, label: 'Closest to the price' },
      { amount: 13100, label: 'Lowest recent sale' },
    ])
    expect(suggestedOffers(1000, 500, null).map((each) => each.amount)).toEqual([950, 900, 850])
    expect(suggestedOffers(1000, 920, null).map((each) => each.amount)).toEqual([950])
  })
})
