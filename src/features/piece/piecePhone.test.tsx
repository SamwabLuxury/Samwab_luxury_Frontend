import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { sizeGuideFrom } from './api/mapListingDetail'

// Phone and computer layouts are both in the page (CSS decides); these read them by name.

describe('piece page on phones (Figma 03 · Piece page · mobile)', () => {
  it('swipes through every photo and opens Look closer, one detail at a time', async () => {
    renderAt('/piece/kelly-28-gold-togo')
    const photos = screen.getByRole('list', { name: 'Kelly 28, Gold Togo, photos' })
    expect(within(photos).getAllByRole('listitem')).toHaveLength(6)

    await userEvent.click(screen.getByRole('button', { name: /Look closer$/ }))
    const viewer = screen.getByRole('dialog', { name: 'Look closer: Lot 01 · Kelly 28' })
    expect(within(viewer).getByText('Detail 01 / 06')).toBeInTheDocument()
    await userEvent.click(within(viewer).getByRole('button', { name: /Next/ }))
    expect(within(viewer).getByText('Detail 02 / 06')).toBeInTheDocument()
    expect(within(viewer).getByRole('heading', { name: 'Back' })).toBeInTheDocument()
    expect(within(viewer).getByRole('link', { name: /Ask on WhatsApp/ })).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: /Look closer/ })).not.toBeInTheDocument()
  })

  it('shows the lot, where it is from, and the price against recent sales', () => {
    renderAt('/piece/kelly-28-gold-togo')
    expect(screen.getByText('Lot')).toBeInTheDocument()
    expect(screen.getByText('From Drop 03 · presented live Thu 18:00')).toBeInTheDocument()
    expect(screen.getByText(/Recent sales, Excellent/)).toBeInTheDocument()
    expect(screen.getByText('Lot record')).toBeInTheDocument()
  })

  it('opens the description with every recorded detail and the passport number', async () => {
    renderAt('/piece/kelly-28-gold-togo')
    await userEvent.click(screen.getByRole('button', { name: 'Description' }))
    const sheet = screen.getByRole('dialog', { name: 'Description' })
    expect(within(sheet).getByText('Lot 01 · Hermès Kelly 28')).toBeInTheDocument()
    expect(within(sheet).getByText('Nº 0042 17')).toBeInTheDocument()
    expect(within(sheet).getByText('Drop 03 · Lot 01')).toBeInTheDocument()
    expect(within(sheet).getByRole('link', { name: /Open the passport/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/verify\//),
    )

    // On to the size guide, in centimetres or inches.
    await userEvent.click(within(sheet).getByRole('button', { name: /Size guide/ }))
    const guide = screen.getByRole('dialog', { name: 'Size guide' })
    const table = within(guide).getByRole('table')
    expect(within(table).getByRole('columnheader', { name: 'Length' })).toBeInTheDocument()
    expect(within(table).getAllByRole('cell')[1]).toHaveTextContent('28')
    await userEvent.click(within(guide).getByRole('button', { name: 'in' }))
    expect(within(table).getAllByRole('cell')[1]).toHaveTextContent('11')
  })

  it('buys from the bar at the foot of the screen: into the bag and on to checkout', async () => {
    const router = renderAt('/piece/constance-24-etoupe')
    await userEvent.click(screen.getByRole('button', { name: /^Buy now · \$/ }))
    // Checkout is for members: a guest is asked to sign in over checkout itself.
    const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
    expect(router.state.location.pathname).toBe('/checkout')
    // Closing it leaves her on checkout; the piece is in her bag.
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    await userEvent.click(screen.getByRole('link', { name: 'Back to the shop' }))
    expect(screen.getAllByRole('link', { name: 'Bag (3)' }).length).toBeGreaterThan(0)
  })

  it('saves a piece for later from the heart over the photo', async () => {
    renderAt('/piece/constance-24-etoupe')
    const heart = screen.getAllByRole('button', { name: 'Save' })[0] as HTMLElement
    await userEvent.click(heart)
    expect(screen.getAllByRole('button', { name: 'Saved' })[0]).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('sizeGuideFrom (API attributes)', () => {
  it('reads measured attributes in centimetres, in the guide’s order', () => {
    expect(
      sizeGuideFrom('28 cm', { height_cm: 22, width_cm: 28, depth_cm: 10, hardware: 'gold' }),
    ).toEqual({
      label: '28 cm',
      measurements: [
        { label: 'Length', cm: 28 },
        { label: 'Height', cm: 22 },
        { label: 'Depth', cm: 10 },
      ],
    })
  })

  it('has no size guide when nothing about the size is known', () => {
    expect(sizeGuideFrom('', { hardware: 'gold' })).toBeUndefined()
  })
})
