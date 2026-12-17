import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { resetPlaceholderSell } from './api/placeholderSell'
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
    expect(await heading('The agreement.')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?ask=650000&floor=580000')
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
})
