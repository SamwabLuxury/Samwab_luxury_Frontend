import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Accordion } from './Accordion'

const items = [
  { id: 'a', title: 'First', content: 'First body' },
  { id: 'b', title: 'Second', content: 'Second body' },
]

describe('Accordion', () => {
  it('opens the default item only', () => {
    render(<Accordion items={items} defaultOpenId="a" />)
    expect(screen.getByRole('button', { name: 'First' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Second body')).not.toBeVisible()
  })

  it('keeps a single item open at a time', async () => {
    render(<Accordion items={items} defaultOpenId="a" />)
    await userEvent.click(screen.getByRole('button', { name: 'Second' }))
    expect(screen.getByText('Second body')).toBeVisible()
    expect(screen.getByText('First body')).not.toBeVisible()
  })
})
