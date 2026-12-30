import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api'
import {
  placeholderSell,
  resetPlaceholderSell,
  setPlaceholderIdentity,
  setPlaceholderPayouts,
} from './api/placeholderSell'
import { sellService } from './model/service'
import { checkedDraft, openSignedIn } from './sellTestkit'

beforeEach(() => resetPlaceholderSell(0))

const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })

describe('S20 · How do you want to sell?', () => {
  it('offers consigning, with buying it outright not available yet', async () => {
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/how`)

    expect(await heading('How do you want to sell?')).toBeInTheDocument()
    expect(screen.getAllByText('V · Price').length).toBeGreaterThan(0)
    expect(await screen.findByText('about $3,600')).toBeInTheDocument()
    expect(
      screen.getByText(/if it sells at the typical price of \$4,800, after our 25% fee/),
    ).toBeInTheDocument()
    expect(screen.getByText('Not available')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Sell it to us now/ })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /List it with us/ })).toBeChecked()

    await userEvent.click(screen.getByRole('link', { name: 'Continue with consign' }))
    expect(await heading('Your price.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/price`)
  })
})

describe('S11 · Your price', () => {
  it('shows the range, what she receives, and a price above it', async () => {
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')

    expect(await screen.findByText('$4,200')).toBeInTheDocument()
    expect(screen.getByText('$4,800')).toBeInTheDocument()
    expect(screen.getByText('$5,400')).toBeInTheDocument()
    expect(screen.getByText(/Based on 12 sales/)).toBeInTheDocument()
    expect(screen.getByText('Dust bag included')).toBeInTheDocument()

    const ask = screen.getByLabelText('Asking price (USD)')
    await userEvent.clear(ask)
    await userEvent.type(ask, '6500')
    expect(screen.getByText('Samwab’s fee 25% · you receive $4,875')).toBeInTheDocument()
    expect(
      screen.getByText(
        '$6,500 is above the range for this bag. It may take longer to sell. You can still list it at this price.',
      ),
    ).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Lowest price you’ll accept (USD)'), '7000')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(
      await screen.findByText('Your lowest price can’t be above your asking price.'),
    ).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText('Lowest price you’ll accept (USD)'))
    await userEvent.type(screen.getByLabelText('Lowest price you’ll accept (USD)'), '5800')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    // F21: S12 comes between her price and the agreement, carrying both prices.
    expect(await heading('How should it be authenticated?')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=650000&floor=580000')
    await userEvent.click(screen.getByRole('radio', { name: /Authenticated before it ships/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    // F24: S13 (payouts) comes before the agreement, carrying both prices.
    expect(await heading('Set up payouts to list it.')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=650000&floor=580000')
    await userEvent.click(await screen.findByRole('button', { name: 'Continue to the agreement' }))
    expect(await heading('The agreement.')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=650000&floor=580000')
  })

  it('lets her turn offers off, carried to the agreement and sent with the listing', async () => {
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')
    const offers = screen.getByRole('checkbox', { name: 'Let buyers make offers' })
    expect(offers).toBeChecked()
    const lowest = screen.getByLabelText('Lowest price you’ll accept (USD)')
    await userEvent.type(lowest, '9999999')

    await userEvent.click(offers)
    expect(lowest).toBeDisabled()
    expect(screen.getByText('Only used when buyers can make offers.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    // With offers off her lowest price is neither checked nor sent.
    expect(await heading('How should it be authenticated?')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=480000&offers=no')
    await userEvent.click(screen.getByRole('radio', { name: /Authenticated before it ships/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await heading('Set up payouts to list it.')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=480000&offers=no')
    await userEvent.click(await screen.findByRole('button', { name: 'Continue to the agreement' }))
    expect(await heading('The agreement.')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=480000&offers=no')

    const list = vi.spyOn(sellService, 'list')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))
    expect(await heading('Your bag is live.')).toBeInTheDocument()
    expect(list).toHaveBeenCalledWith(
      id,
      expect.objectContaining({ floor_minor: null, takes_offers: false }),
    )
    list.mockRestore()
  })

  it('starts at the typical price', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')
    expect(await screen.findByLabelText('Asking price (USD)')).toHaveValue('4,800')
  })

  it('asks for a price when there are too few sales for a range', async () => {
    const id = await checkedDraft({ price: 'specialist' })
    await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')

    expect(await screen.findByText('Specialist pricing')).toBeInTheDocument()
    expect(screen.getByText(/aren’t enough recent sales of this bag/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    expect(await screen.findByText('Add your asking price.')).toBeInTheDocument()
  })

  it('says eBay asking prices are asking prices, never sales', async () => {
    const id = await checkedDraft({ price: 'market' })
    await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')

    expect(await screen.findByText('$5,000')).toBeInTheDocument()
    expect(screen.getByText('Listed on eBay now (asking prices, not sales)')).toBeInTheDocument()
    expect(screen.getByText('$4,500 – $5,600')).toBeInTheDocument()
    expect(screen.getByText(/These are asking prices, not sales\./)).toBeInTheDocument()
    expect(screen.queryByText(/from recent sales/)).not.toBeInTheDocument()
    expect(screen.queryByText(/sold for/i)).not.toBeInTheDocument()
  })

  it('waits while the price is worked out, then fills it in', async () => {
    const { placeholderScenario } = await import('./api/placeholderSell')
    const id = await checkedDraft({ price: 'pending' })
    await openSignedIn(`/sell/bags/${id}/price`)
    await heading('Your price.')

    expect(await screen.findByText('Working out your price')).toBeInTheDocument()
    expect(screen.getByText(/It takes a minute or two\./)).toBeInTheDocument()
    expect(screen.queryByText('Specialist pricing')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Asking price (USD)')).toHaveValue('')

    placeholderScenario.price = 'ready'
    expect(await screen.findByText('$5,400', {}, { timeout: 4_000 })).toBeInTheDocument()
    expect(screen.getByLabelText('Asking price (USD)')).toHaveValue('4,800')
  })

  it('keeps what she typed when the range arrives', async () => {
    const { placeholderScenario } = await import('./api/placeholderSell')
    const id = await checkedDraft({ price: 'pending' })
    await openSignedIn(`/sell/bags/${id}/price`)
    await screen.findByText('Working out your price')

    await userEvent.type(screen.getByLabelText('Asking price (USD)'), '5200')
    placeholderScenario.price = 'ready'
    expect(await screen.findByText('$5,400', {}, { timeout: 4_000 })).toBeInTheDocument()
    expect(screen.getByLabelText('Asking price (USD)')).toHaveValue('5200')
  })
})

describe('S10.5 and S12 · authenticated first (E55, F21)', () => {
  it('offers both ways, with nothing chosen for her', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/authenticate?ask=490000`)
    expect(await heading('How should it be authenticated?')).toBeInTheDocument()
    expect(screen.getAllByText('VI · List it').length).toBeGreaterThan(0)

    const first = screen.getByRole('radio', { name: /Authenticate first/ })
    const later = screen.getByRole('radio', { name: /Authenticated before it ships/ })
    expect(first).toBeEnabled()
    expect(later).toBeEnabled()
    expect(first).not.toBeChecked()
    expect(later).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
    expect(screen.getByText('Never listed, no buyer involved')).toBeInTheDocument()
    expect(screen.getByText('After it sells, before it ships')).toBeInTheDocument()

    await userEvent.click(first)
    expect(screen.getByRole('button', { name: 'Send it to LegitApp' })).toBeEnabled()
  })

  it('says when authenticating first isn’t available for this model', async () => {
    const id = await checkedDraft({ authenticateFirst: 'unavailable' })
    await openSignedIn(`/sell/bags/${id}/authenticate?ask=490000`)
    await heading('How should it be authenticated?')

    expect(screen.getByRole('radio', { name: /Authenticate first/ })).toBeDisabled()
    expect(screen.getByText(/Not available for this model yet\./)).toBeInTheDocument()
  })

  it('sends a bag that must go first to LegitApp, then lists it as authenticated', async () => {
    const id = await checkedDraft({ authenticateFirst: 'required' })
    const router = await openSignedIn(`/sell/bags/${id}/check`)

    // S10.5
    expect(await heading('It passed. Next, LegitApp.')).toBeInTheDocument()
    expect(screen.getByText('Needs authentication first')).toBeInTheDocument()
    expect(
      screen.getByText(/is among the most copied bags, so we always have it authenticated first/),
    ).toBeInTheDocument()

    // S12: only the first way, already chosen.
    void router.navigate(`/sell/bags/${id}/authenticate?ask=490000`)
    await heading('How should it be authenticated?')
    expect(screen.getByRole('radio', { name: /Authenticated before it ships/ })).toBeDisabled()
    expect(screen.getByRole('radio', { name: /Authenticate first/ })).toBeChecked()
    await userEvent.click(screen.getByRole('button', { name: 'Send it to LegitApp' }))

    expect(await heading('LegitApp is checking your bag.')).toBeInTheDocument()
    expect(screen.getByText('With LegitApp')).toBeInTheDocument()
    expect(
      screen.getByText('We’re sending your bag’s photos to LegitApp. We’ll email you the result.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to your desk' })).toHaveAttribute('href', '/sell')

    // Coming back from the desk opens it here; LegitApp's pass has arrived meanwhile.
    const later = Date.now() + 5_000
    const clock = vi.spyOn(Date, 'now').mockReturnValue(later)
    void router.navigate(`/sell/bags/${id}`)
    expect(await heading('It passed. You can list it.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/authenticate`)
    expect(screen.getByText('LA-2612-0417')).toBeInTheDocument()
    clock.mockRestore()

    void router.navigate(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    vi.spyOn(Date, 'now').mockReturnValue(later)
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))

    expect(await heading('Live, and authenticated.')).toBeInTheDocument()
    expect(screen.getByText('Authenticated by LegitApp')).toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('won’t list a bag that must go first before LegitApp passes it', async () => {
    const id = await checkedDraft({ authenticateFirst: 'required' })
    await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))

    expect(
      await screen.findByText('Your bag is with LegitApp. We’ll list it as soon as it passes.'),
    ).toBeInTheDocument()
  })
})

describe('S14 · The agreement, and S15 · Listed', () => {
  it('shows what she receives, needs every tick and her name, then lists the bag', async () => {
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')

    expect(await screen.findByText('At your price of $4,900')).toBeInTheDocument()
    expect(await screen.findByText('You receive $3,675')).toBeInTheDocument()
    expect(screen.getByText('Fee $1,225')).toBeInTheDocument()
    const boxes = await screen.findAllByRole('checkbox')
    expect(boxes).toHaveLength(5)
    for (const box of boxes) expect(box).not.toBeChecked()
    const list = screen.getByRole('button', { name: 'Agree and list it' })
    expect(list).toBeDisabled()
    expect(screen.getByText('Tick all five to continue.')).toBeInTheDocument()

    for (const box of boxes) await userEvent.click(box)
    expect(list).toBeDisabled()
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    expect(list).toBeEnabled()
    await userEvent.click(list)

    expect(await heading('Your bag is live.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/listed`)
    expect(screen.getByText('Authenticated before it ships')).toBeInTheDocument()
    expect(screen.getByText('$4,900 USD')).toBeInTheDocument()
    expect(screen.getByText('Ship within 3 working days')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sell another bag' })).toHaveAttribute(
      'href',
      '/sell/new',
    )
  })

  it('says so when the consignment agreement isn’t published yet', async () => {
    const id = await checkedDraft({ agreementPublished: false })
    await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')

    expect(
      await screen.findByText(/The consignment agreement isn’t published yet/),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agree and list it' })).toBeDisabled()
  })

  it('sends her back to the price when the agreement has no price', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/agreement`)
    expect(await heading('Your price.')).toBeInTheDocument()
  })
})

describe('the selling desk', () => {
  it('starts a bag in the new flow and lists her bags in progress', async () => {
    const id = await checkedDraft()
    await openSignedIn('/sell')

    expect(await screen.findByRole('heading', { name: 'Bags in progress' })).toBeInTheDocument()
    expect(screen.getByText('Passed · set your price')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Continue: Chanel Top Handle Flap Bag' }),
    ).toHaveAttribute('href', `/sell/bags/${id}`)
    for (const link of screen.getAllByRole('link', { name: 'Send a piece in' })) {
      expect(link).toHaveAttribute('href', '/sell/new')
    }
  })

  it('puts her bags in progress before the listings, in the desk menu (F43)', async () => {
    await checkedDraft()
    await openSignedIn('/sell')
    const progress = await screen.findByRole('heading', { name: 'Bags in progress' })
    const listings = screen.getByRole('table', { name: 'Your listings' })
    expect(
      progress.compareDocumentPosition(listings) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    const menu = screen.getByRole('navigation', { name: 'Selling desk' })
    expect(within(menu).getByRole('link', { name: 'In progress' })).toHaveAttribute(
      'href',
      '/sell#in-progress',
    )
  })

  it('keeps a bag held for a price check under bags in progress (F43)', async () => {
    const id = await checkedDraft()
    await placeholderSell.authenticate(id, 'before_shipping')
    await placeholderSell.list(id, {
      ask_minor: 200000,
      floor_minor: null,
      agreement_version: '1.0',
      signed_name: 'Amara Bello',
      agreed: [],
    })
    await openSignedIn('/sell')
    expect(await screen.findByText('Listed · we’re checking your price')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^See it: / })).toHaveAttribute(
      'href',
      `/sell/bags/${id}`,
    )
  })

  it('shows the bags she is selling in My Vault too (F43)', async () => {
    await checkedDraft()
    await openSignedIn('/my-vault')
    expect(await screen.findByRole('heading', { name: 'Bags you’re selling' })).toBeInTheDocument()
    expect(screen.getByText('Passed · set your price')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open your selling desk' })).toHaveAttribute(
      'href',
      '/sell',
    )
  })
})

describe('S13 · Set up payouts', () => {
  it('shows both rows not set up, then the bank checked and the card saved', async () => {
    setPlaceholderPayouts({ checkMs: 0 })
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/payouts?ask=490000`)

    expect(await heading('Set up payouts to list it.')).toBeInTheDocument()
    expect(screen.getAllByText('VI · List it').length).toBeGreaterThan(0)
    expect(
      await screen.findByText(
        'Where we send what you receive. Set up with Stripe, about 5 minutes.',
      ),
    ).toBeInTheDocument()
    expect(
      screen.getByText('For the failed-sale fee only. Never charged otherwise.'),
    ).toBeInTheDocument()
    expect(screen.getAllByText('Not set up')).toHaveLength(2)
    expect(
      screen.getByText(
        'Your bank details go straight to Stripe. Samwab never sees or stores them.',
      ),
    ).toBeInTheDocument()

    // Stripe's form (the placeholder comes straight back, as if she had filled it in).
    await userEvent.click(screen.getByRole('button', { name: 'Set up with Stripe' }))
    expect(await screen.findByText('Bank account ···· 0912 · Paid in USD')).toBeInTheDocument()
    expect(screen.getByText('Set up')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=490000&payouts=back')

    await userEvent.click(screen.getByRole('button', { name: 'Add a card' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Save card' }))
    expect(
      await screen.findByText('Visa ···· 4417 · for the failed-sale fee only'),
    ).toBeInTheDocument()
    expect(screen.getByText('Saved')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Continue to the agreement' }))
    expect(await heading('The agreement.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      `/sell/bags/${id}/payouts?ask=490000`,
    )
  })

  it('says Stripe is checking her bank while it does', async () => {
    setPlaceholderPayouts({ checkMs: 60_000 })
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/payouts?ask=490000`)
    await userEvent.click(await screen.findByRole('button', { name: 'Set up with Stripe' }))
    expect(await screen.findByText('Checking')).toBeInTheDocument()
    expect(screen.getByText('Bank account ···· 0912')).toBeInTheDocument()
    expect(
      screen.getByText('Stripe is checking your bank account. This usually takes a minute or two.'),
    ).toBeInTheDocument()
  })

  it('lets her go on without payouts while they aren’t required', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/payouts?ask=490000`)
    expect(
      await screen.findByText('You can list it now and finish this before your first payout.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Continue to the agreement' })).toBeEnabled()
  })

  it('holds the agreement back while payouts are required and not done', async () => {
    setPlaceholderPayouts({ required: true })
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/payouts?ask=490000`)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Continue to the agreement' })).toBeDisabled(),
    )
    expect(
      screen.queryByText('You can list it now and finish this before your first payout.'),
    ).not.toBeInTheDocument()
  })

  it('sends her back to S13 if the server refuses to list without payouts', async () => {
    setPlaceholderPayouts({ required: true })
    const id = await checkedDraft()
    const router = await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))
    expect(await heading('Set up payouts to list it.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/payouts`)
  })

  it('says when Stripe’s link expired', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/payouts?ask=490000&payouts=again`)
    expect(
      await screen.findByText(
        'Stripe’s page timed out before you finished. Open it again to carry on.',
      ),
    ).toBeInTheDocument()
  })

  it('sends her back to the price when there is no price', async () => {
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/payouts`)
    expect(await heading('Your price.')).toBeInTheDocument()
  })
})

describe('S1.3 · Confirm it’s you, before listing', () => {
  it('says why the bag isn’t listed and links to the ID check', async () => {
    setPlaceholderIdentity({ required: true })
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))
    expect(
      await screen.findByText(/Confirm it’s you to list it: a photo of your ID and a selfie/),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Confirm it’s you' })).toHaveAttribute(
      'href',
      '/become-seller?step=identity',
    )
  })

  it('lists once Stripe has confirmed it', async () => {
    setPlaceholderIdentity({ required: true, checkMs: 0 })
    const { placeholderIdentity } = await import('./api/placeholderSell')
    await placeholderIdentity.start('/become-seller?step=identity')
    const id = await checkedDraft()
    await openSignedIn(`/sell/bags/${id}/agreement?ask=490000`)
    await heading('The agreement.')
    for (const box of await screen.findAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.type(screen.getByLabelText('Your full name, to sign'), 'Amara Bello')
    await userEvent.click(screen.getByRole('button', { name: 'Agree and list it' }))
    expect(await heading('Your bag is live.')).toBeInTheDocument()
  })
})

describe('S15 · Authenticate now (E64, F31)', () => {
  async function listedNow(scenario: Parameters<typeof checkedDraft>[0] = {}) {
    const id = await checkedDraft(scenario)
    await placeholderSell.authenticate(id, 'before_shipping')
    await placeholderSell.list(id, {
      ask_minor: 490000,
      floor_minor: null,
      agreement_version: '1.0',
      signed_name: 'Amara Bello',
      agreed: [],
    })
    return id
  }
  const panel = () => screen.findByRole('region', { name: /Authenticate now|with LegitApp/ })

  it('sends her live bag to LegitApp; it stays on sale and the badge shows once it passes', async () => {
    const id = await listedNow()
    const router = await openSignedIn(`/sell/bags/${id}/listed?ask=490000`)
    expect(await heading('Your bag is live.')).toBeInTheDocument()
    const offer = await panel()
    expect(offer).toHaveTextContent(
      'Buyers see it before they buy, so it sells faster. It stays on sale while LegitApp checks it.',
    )
    expect(offer).not.toHaveTextContent('Free unless')

    await userEvent.click(screen.getByRole('button', { name: 'Authenticate now' }))

    expect(await screen.findByRole('heading', { name: 'Your bag is with LegitApp.' })).toBeVisible()
    expect(
      screen.getByText(
        'We’re sending your bag’s photos to LegitApp. We’ll email you the result. It stays on sale meanwhile.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Authenticate now' })).not.toBeInTheDocument()
    expect(screen.getByText('Authenticated before it ships')).toBeInTheDocument()

    // Coming back later from the desk: LegitApp's pass has arrived meanwhile.
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000)
    void router.navigate('/sell')
    await screen.findAllByRole('link', { name: 'Send a piece in' })
    void router.navigate(`/sell/bags/${id}/listed?ask=490000`)
    expect(await heading('Live, and authenticated.')).toBeInTheDocument()
    expect(screen.getByText('Authenticated by LegitApp')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: /LegitApp|Authenticate now/ })).toBeNull()
    vi.restoreAllMocks()
  })

  it('takes it off sale if it doesn’t pass', async () => {
    const id = await listedNow({ authenticateNow: 'fails' })
    await sellService.authenticateNow(id)
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 5_000)

    const router = await openSignedIn(`/sell/bags/${id}/listed?ask=490000`)
    await waitFor(() => expect(router.state.location.pathname).not.toMatch(/listed$/))
    expect(await heading('It didn’t pass LegitApp’s authentication.')).toBeInTheDocument()

    expect(
      screen.getByText(/didn’t pass LegitApp’s authentication, so we’ve taken it off sale\./),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/sell/bags/${id}/check`)
    expect(screen.getByText('LegitApp case LA-2612-0533')).toBeInTheDocument()
    expect(screen.queryByText(/nothing is listed/)).toBeNull()
    vi.restoreAllMocks()
  })

  it('isn’t offered when the model can’t be authenticated first, or once it went first', async () => {
    const id = await listedNow({ authenticateFirst: 'unavailable' })
    await openSignedIn(`/sell/bags/${id}/listed?ask=490000`)
    expect(await heading('Your bag is live.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Authenticate now' })).toBeNull()
  })

  it('says why when the server refuses', async () => {
    const id = await listedNow()
    await openSignedIn(`/sell/bags/${id}/listed?ask=490000`)
    await heading('Your bag is live.')
    const refuse = vi.spyOn(sellService, 'authenticateNow').mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'authenticate_now_unavailable',
        detail: 'This bag can’t be sent for authentication now.',
      }),
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Authenticate now' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This bag can’t be sent for authentication now.',
    )
    refuse.mockRestore()
  })
})

describe('S15 · A price far under our range waits for staff (E77)', () => {
  async function listedAt(ask: number) {
    const id = await checkedDraft()
    await placeholderSell.authenticate(id, 'before_shipping')
    await placeholderSell.list(id, {
      ask_minor: ask,
      floor_minor: null,
      agreement_version: '1.0',
      signed_name: 'Amara Bello',
      agreed: [],
    })
    return id
  }

  it('says we are checking her price, never that it is live, and gives no reason', async () => {
    const id = await listedAt(200000) // under 60% of the $4,200 low end
    await openSignedIn(`/sell/bags/${id}/listed?ask=200000`)
    expect(await heading('We’re checking your price.')).toBeInTheDocument()
    expect(screen.getByText(/We’ll email you when it’s live/)).toBeInTheDocument()
    expect(screen.queryByText('This is how buyers see it.')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Chanel|Classic|Flap/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Authenticate now' })).not.toBeInTheDocument()
    expect(document.body).not.toHaveTextContent(/fake|counterfeit/i)
  })

  it('goes live at 60% of the low end or more', async () => {
    const id = await listedAt(252000)
    await openSignedIn(`/sell/bags/${id}/listed?ask=252000`)
    expect(await heading('Your bag is live.')).toBeInTheDocument()
  })
})
