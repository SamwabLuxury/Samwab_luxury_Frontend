import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { materialNotice } from './api/mapListingDetail'

describe('piece page (F36)', () => {
  it('steps to the lots either side, round the drop', async () => {
    const router = renderAt('/piece/kelly-28-gold-togo')
    await screen.findByRole('heading', { level: 1, name: /Kelly 28/ })
    const lots = screen.getByRole('navigation', { name: 'Other lots' })
    expect(lots).toHaveTextContent('‹ Previous lot')
    await userEvent.click(screen.getByRole('link', { name: 'Next lot ›' }))
    expect(router.state.location.pathname).not.toBe('/piece/kelly-28-gold-togo')
    expect(router.state.location.pathname).toMatch(/^\/piece\//)
  })

  it('says how to see more photos', async () => {
    renderAt('/piece/kelly-28-gold-togo')
    await screen.findByRole('heading', { level: 1, name: /Kelly 28/ })
    // Computers: a line under the photo. Phones: a pill beside "1 / 6 · Look closer".
    expect(screen.getByRole('link', { name: 'Ask for more on WhatsApp' })).toBeVisible()
    expect(screen.getByText(/^\d+ photos ·/)).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ask for more photos on WhatsApp' })).toBeVisible()
  })
})

describe('material notice (F36, E69)', () => {
  const notice = {
    materials: ['Crocodile'],
    exotic: true,
    cites_listed: true,
    domestic_only: false,
    notes: [],
  }

  it('says what the material means for buying it', () => {
    expect(materialNotice(notice)).toBe(
      'Exotic leather: Crocodile. Ships within the United States only: CITES trade rules stop it crossing borders.',
    )
    expect(materialNotice({ ...notice, cites_listed: false, notes: ['With its papers.'] })).toBe(
      'Exotic leather: Crocodile. With its papers.',
    )
    expect(
      materialNotice({
        ...notice,
        materials: ['Coral'],
        exotic: false,
        cites_listed: false,
        domestic_only: true,
      }),
    ).toBe('Coral. Ships within the United States only.')
    expect(materialNotice(null)).toBeUndefined()
  })
})
