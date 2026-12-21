import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { products } from '../data/products.mock'
import type { PassportRecord } from '../record/types'
import { PassportCard } from './PassportCard'

const product = products[0]!
const passport = (stamps: PassportRecord['stamps']): PassportRecord => ({
  description: 'Togo · gold',
  checkedBy: 'LegitApp · E-48213',
  condition: 'Excellent',
  restoration: 'None',
  custody: 'Vault 1',
  verified: stamps.includes('Verified'),
  stamps,
})

describe('PassportCard stamps (F28: the designer’s hallmarks)', () => {
  it('draws the four hallmarks in order, with their words', () => {
    render(<PassportCard product={product} passport={passport(['Received', 'Graded'])} />)
    const items = within(screen.getByRole('list', { name: 'Stamps' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Received',
      'Graded',
      'Verified (not yet)',
      'Vault (not yet)',
    ])
    for (const item of items) expect(item.querySelector('svg[aria-hidden]')).not.toBeNull()
    // The latest stamp is in gilt; one not earned yet is faint.
    expect(items[1]).toHaveClass('text-gold-deep')
    expect(items[0]).toHaveClass('text-ink')
    expect(items[3]).toHaveClass('text-ink/30')
  })
})
