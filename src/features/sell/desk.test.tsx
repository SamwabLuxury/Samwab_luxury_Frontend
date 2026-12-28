import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { apiDesk, toDeskListing, toDeskVaultPiece } from './api/deskApi'
import { setPlaceholderDesk, setPlaceholderVault } from './api/placeholderDesk'
import { setPlaceholderSales } from './api/placeholderSales'
import type { DeskListing } from './api/deskApi'

async function openDesk() {
  const router = renderAt('/sign-in')
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
  void router.navigate('/sell')
  await screen.findByRole('heading', { level: 1, name: /, Amara.$/ })
  return router
}

function listing(over: Partial<DeskListing>): DeskListing {
  return {
    id: 'l-1',
    title: 'Chanel Classic Flap',
    brand: 'Chanel',
    passportNumber: '0042 17',
    status: 'live',
    price: 4900,
    takesOffers: true,
    openOffers: 0,
    bestOffer: null,
    dropNumber: null,
    authenticated: false,
    image: null,
    ...over,
  }
}

afterEach(() => {
  setPlaceholderDesk(null)
  setPlaceholderSales(null)
  setPlaceholderVault(null)
})

describe('the selling desk on real data (E65, F32)', () => {
  it('shows her listings, the offer waiting for her and the count in the menu', async () => {
    setPlaceholderVault([])
    const inTwoDays = new Date(Date.now() + 2 * 86_400_000).toISOString()
    setPlaceholderDesk([
      listing({
        openOffers: 2,
        bestOffer: { amount: 4500, expiresAt: inTwoDays, conversationId: 'c-9' },
      }),
      listing({ id: 'l-2', title: 'Hermès Constance 24', brand: 'Hermès', status: 'sold' }),
      listing({ id: 'l-3', title: 'Dior Saddle', brand: 'Dior', status: 'withdrawn' }),
    ])
    await openDesk()

    expect(await screen.findByText(/Needs you · 2 offers on Chanel Classic Flap/)).toBeVisible()
    expect(screen.getByText(/Best \$4,500 from a buyer\. Listed at \$4,900\./)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Offers (2)' })).toHaveAttribute('href', '/sell#offers')

    const table = screen.getByRole('table', { name: 'Your listings' })
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows.map((row) => row.textContent)).toEqual([
      expect.stringMatching(/Chanel Classic Flap.*On sale.*\$4,900.*2.*See it/),
      expect.stringMatching(/Hermès Constance 24.*Sold/),
      expect.stringMatching(/Dior Saddle.*Taken down/),
    ])
    expect(
      within(table).getByRole('link', { name: 'See Chanel Classic Flap as buyers do' }),
    ).toHaveAttribute('href', '/piece/l-1')
    expect(screen.getByText('Offers waiting')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Answer the offer' })).toHaveAttribute(
      'href',
      '/messages/c-9',
    )
  })

  it('says when nothing is listed, with no offers in the menu', async () => {
    setPlaceholderDesk([])
    setPlaceholderSales([])
    setPlaceholderVault([])
    await openDesk()

    expect(await screen.findByText(/Nothing listed yet/)).toBeVisible()
    expect(screen.getByText('Nothing on sale yet')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Offers' })).toBeInTheDocument()
    expect(screen.queryByText(/Needs you/)).toBeNull()
  })

  it('shows “Off” where she turned offers off, and an authenticated bag', async () => {
    setPlaceholderDesk([listing({ takesOffers: false, authenticated: true })])
    await openDesk()

    const [row] = within(await screen.findByRole('table', { name: 'Your listings' }))
      .getAllByRole('row')
      .slice(1)
    expect(row).toHaveTextContent(/Authenticated/)
    expect(row).toHaveTextContent(/Off/)
  })
})

describe('the desk API (E65)', () => {
  it('reads her listings from the API, with her best offer and cover photo', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      const body = url.includes('/sell/desk/')
        ? { live: 1, sold: 0, open_offers: 1 }
        : {
            next: null,
            previous: null,
            results: [
              {
                id: 'l-9',
                piece: {
                  title: 'Chanel Classic Flap',
                  brand: { name: 'Chanel' },
                  passport_number: null,
                  media: [
                    { sizes: { thumb: 'https://img/detail.jpg' }, kind: 'detail', alt: 'Stamp' },
                    {
                      sizes: { thumb: 'https://img/front.jpg' },
                      kind: 'listing',
                      alt: 'Front',
                      sort_order: 0,
                    },
                  ],
                },
                ask: { amount: 490000, currency: 'USD' },
                status: 'live',
                verification_label: 'authenticated_by_legitapp',
                takes_offers: true,
                open_offers: 1,
                best_offer: {
                  id: 'o-1',
                  conversation_id: 'c-1',
                  amount: { amount: 450000, currency: 'USD' },
                  expires_at: '2026-12-24T10:00:00Z',
                },
                drop_number: 4,
              },
            ],
          }
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })

    const [one] = await apiDesk.listings()
    expect(one).toMatchObject({
      id: 'l-9',
      price: 4900,
      bestOffer: { amount: 4500, expiresAt: '2026-12-24T10:00:00Z', conversationId: 'c-1' },
      dropNumber: 4,
      authenticated: true,
      passportNumber: null,
    })
    expect(one!.image).toMatchObject({ src: 'https://img/front.jpg', alt: 'Front' })
    expect(await apiDesk.summary()).toEqual({ live: 1, sold: 0, openOffers: 1, inVault: 0 })
    expect(String(fetchSpy.mock.calls[0]![0])).toContain('/api/v1/sell/listings/')
    fetchSpy.mockRestore()
  })

  it('has no photo when the piece has none', () => {
    const mapped = toDeskListing({
      id: 'x',
      piece: { title: 'T', brand: { name: 'B' }, passport_number: null, media: [] },
      ask: { amount: 100, currency: 'USD' },
      status: 'sold',
      verification_label: 'verification_pending',
      takes_offers: false,
      open_offers: 0,
      best_offer: null,
      drop_number: null,
    })
    expect(mapped.image).toBeNull()
  })

  it('shows her pieces kept in the vault and not for sale, with a way to ask (F41)', async () => {
    await openDesk()

    const table = await screen.findByRole('table', { name: 'Your listings' })
    expect(await within(table).findByText('Vault 1 · not listed')).toBeVisible()
    expect(within(table).getByText('Vault 1 · shelf 14-B')).toBeVisible()
    expect(
      within(table)
        .getByRole('link', { name: /^Ask us about selling / })
        .getAttribute('href'),
    ).toContain('concierge=open')
  })

  it('with only vault pieces the desk isn’t empty', async () => {
    setPlaceholderDesk([])
    setPlaceholderSales([])
    await openDesk()

    expect(await screen.findByText('Vault 1 · not listed')).toBeVisible()
    expect(screen.queryByText(/Nothing listed yet/)).toBeNull()
  })

  it('reads the API’s vault pieces', () => {
    expect(
      toDeskVaultPiece({
        piece: {
          id: 'p1',
          title: 'Kelly 28',
          brand: { name: 'Hermès' },
          passport_number: '0044 05',
          media: [{ sizes: { thumb: 't.jpg' }, kind: 'listing', alt: 'Kelly' }],
        },
        where: 'Vault 1 · shelf 14-B',
      }),
    ).toEqual({
      id: 'p1',
      title: 'Kelly 28',
      brand: 'Hermès',
      passportNumber: '0044 05',
      where: 'Vault 1 · shelf 14-B',
      image: { src: 't.jpg', alt: 'Kelly', tone: 'stone' },
    })
  })
})
