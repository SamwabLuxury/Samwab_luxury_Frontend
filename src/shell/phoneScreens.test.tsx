import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'

// The phone layouts are drawn with CSS (md: breakpoints), so jsdom holds both; these tests read
// the phone parts by their own names.

describe('home on phones (Figma 01 · mobile)', () => {
  it('opens the drop with its count of pieces left and a full-width button to them', () => {
    renderAt('/?phase=live')
    expect(screen.getByText('Drop 03 · Open now · 6 of 8 left')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the eight pieces' })).toHaveAttribute(
      'href',
      '#drop',
    )
    expect(screen.getByText('6 left · 2 sold · presented live Thu 18:00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See the drop' })).toHaveAttribute(
      'href',
      '/shop#drop-pieces',
    )
  })

  it('lists the promise as five numbered steps, the first open, one open at a time', async () => {
    renderAt('/')
    const promise = screen.getByRole('region', {
      name: 'Checked before it reaches you. Vouched for after.',
    })
    const steps = within(promise).getAllByRole('button')
    expect(steps.map((step) => step.textContent)).toEqual([
      '01Received and sealed',
      '02Graded, every mark photographed',
      '03Checked by LegitApp, with a certificate',
      '04Insured in our vault until it ships',
      '05A full refund if it’s ever found not genuine',
    ])
    expect(steps[0]).toHaveAttribute('aria-expanded', 'true')
    expect(within(promise).queryByText(/Entrupy/)).not.toBeInTheDocument()

    await userEvent.click(steps[2] as HTMLElement)
    expect(steps[2]).toHaveAttribute('aria-expanded', 'true')
    expect(steps[0]).toHaveAttribute('aria-expanded', 'false')
    expect(within(promise).getByRole('link', { name: 'How we check every piece' })).toHaveAttribute(
      'href',
      '/trust/how-we-check',
    )
  })

  it('uses the Figma’s words for the next drop and for selling', () => {
    renderAt('/')
    expect(
      screen.getByText(
        'Covers only until it opens. List members see every piece 24 hours early; one email a week.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Send a piece in.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start in ten minutes' })).toHaveAttribute(
      'href',
      '/sell-with-us',
    )
  })
})

describe('the phone footer (Figma 01/02 · mobile)', () => {
  it('checks a passport by its number', async () => {
    const router = renderAt('/shop')
    const footer = screen.getByRole('contentinfo')
    await userEvent.type(within(footer).getByLabelText('Check a passport'), '0042 17')
    await userEvent.click(within(footer).getByRole('button', { name: 'Check this passport' }))
    expect(router.state.location.pathname).toBe('/verify')
    expect(router.state.location.search).toBe('?n=0042%2017')
  })

  it('folds the links into numbered groups and ships to the United States only', async () => {
    renderAt('/shop')
    const footer = screen.getByRole('contentinfo')
    const help = within(footer).getByRole('button', { name: 'Help' })
    expect(help).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(help)
    expect(help).toHaveAttribute('aria-expanded', 'true')
    expect(within(footer).getAllByRole('link', { name: 'Track an order' }).length).toBeGreaterThan(
      0,
    )
    expect(within(footer).getByText('United States · USD')).toBeInTheDocument()
    expect(within(footer).queryByText(/International/)).not.toBeInTheDocument()
  })
})

describe('shop filters on phones (Figma 02 · Shop states · mobile)', () => {
  it('opens the Filters sheet from any pill, keeps focus inside, and closes on the results', async () => {
    renderAt('/shop')
    // The phone pill opens a dialog; the computer pill (same words) opens a panel.
    const phonePill = screen
      .getAllByRole('button', { name: /^Kept by/ })
      .find((button) => button.getAttribute('aria-haspopup') === 'dialog') as HTMLElement
    await userEvent.click(phonePill)

    const sheet = screen.getByRole('dialog', { name: 'Filters' })
    expect(sheet).toHaveFocus()
    expect(within(sheet).getByRole('listbox', { name: 'Kept by' })).toBeInTheDocument()
    expect(within(sheet).getByRole('listbox', { name: 'Price' })).toBeInTheDocument()

    await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
    expect(within(sheet).getByRole('button', { name: /^Show \d+ pieces?$/ })).toHaveFocus()

    await userEvent.click(within(sheet).getByRole('button', { name: /^Show \d+ pieces?$/ }))
    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument()
    expect(phonePill).toHaveFocus()
  })

  it('closes the sheet on Escape', async () => {
    renderAt('/shop')
    await userEvent.click(
      screen
        .getAllByRole('button', { name: /^All filters/ })
        .find((button) => button.getAttribute('aria-haspopup') === 'dialog') as HTMLElement,
    )
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument()
  })
})
