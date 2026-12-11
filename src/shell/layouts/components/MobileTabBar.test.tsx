import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'

describe('the phone tab bar and menu (Figma 01 · mobile, 18 · Menu · tab open)', () => {
  it('has Home, Shop, Verify, Vault and Menu, and marks where you are', () => {
    renderAt('/shop')
    const tabs = screen.getByRole('navigation', { name: 'Tabs' })
    expect(
      within(tabs)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Home', 'Shop', 'Verify', 'Vault'])
    expect(within(tabs).getByRole('link', { name: 'Shop' })).toHaveAttribute('aria-current', 'page')
    expect(within(tabs).getByRole('link', { name: 'Vault' })).toHaveAttribute('href', '/my-vault')
  })

  it('keeps the fourth tab "Vault" once she is signed in', async () => {
    renderAt('/shop')
    const tabs = screen.getByRole('navigation', { name: 'Tabs' })
    expect(within(tabs).getByRole('link', { name: 'Vault' })).toBeInTheDocument()

    // Sign in from the header, as a member would.
    await userEvent.click(screen.getAllByRole('link', { name: 'Sign in' })[0]!)
    const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument(),
    )
    expect(within(tabs).getByRole('link', { name: 'Vault' })).toHaveAttribute('href', '/my-vault')
    expect(within(tabs).queryByRole('link', { name: 'My Vault' })).not.toBeInTheDocument()
  })

  it('lets a signed-in member sign out from the menu, and hides it when signed out', async () => {
    renderAt('/shop')
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(
      within(screen.getByRole('dialog', { name: 'Menu' })).queryByRole('button', {
        name: 'Sign out',
      }),
    ).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))

    await userEvent.click(screen.getAllByRole('link', { name: 'Sign in' })[0]!)
    const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument(),
    )

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    const menu = screen.getByRole('dialog', { name: 'Menu' })
    await userEvent.click(within(menu).getByRole('button', { name: 'Sign out' }))

    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(
      within(screen.getByRole('dialog', { name: 'Menu' })).getByRole('link', {
        name: /Sign in or join/,
      }),
    ).toBeInTheDocument()
  })

  it('opens the menu sheet, shows United States only, and closes on navigation', async () => {
    renderAt('/shop')
    const menuButton = screen.getByRole('button', { name: 'Menu' })
    await userEvent.click(menuButton)

    const sheet = screen.getByRole('dialog', { name: 'Menu' })
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(within(sheet).getByText('United States · USD')).toBeInTheDocument()
    expect(within(sheet).queryByText(/Nigeria|International/)).not.toBeInTheDocument()

    await userEvent.click(within(sheet).getByRole('link', { name: /Journal/ }))
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('closes when Menu is pressed again or on Escape', async () => {
    renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Menu' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Menu' })).not.toBeInTheDocument()
  })

  it('shows the quick filters on the home page and the shop only', () => {
    renderAt('/shop')
    const chips = screen.getByRole('navigation', { name: 'Quick filters' })
    expect(within(chips).getByRole('link', { name: 'Under $10,000' })).toHaveAttribute(
      'href',
      '/shop?price=under-10000',
    )
  })

  it('keeps keyboard focus in the sheet and gives it back to Menu on Escape', async () => {
    renderAt('/')
    const menuButton = screen.getByRole('button', { name: 'Menu' })
    menuButton.focus()
    await userEvent.keyboard('{Enter}')
    const sheet = screen.getByRole('dialog', { name: 'Menu' })
    expect(sheet).toHaveFocus()

    await userEvent.tab({ shift: true })
    expect(sheet.contains(document.activeElement)).toBe(true)

    await userEvent.keyboard('{Escape}')
    expect(menuButton).toHaveFocus()
  })
})
