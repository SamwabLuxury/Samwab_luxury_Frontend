import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { resetProfileService } from '@/features/profile'
import { resetPlaceholderSell } from '@/features/sell-flow'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { createMockAuthService } from '@/features/account'
import { AppProviders } from '@/shell/providers/AppProviders'
import { createMemoryHistory, type TestRouter } from '@/test/memoryHistory'
import { MemoryApp } from '@/test/memoryNavigation'

let currentRouter: TestRouter | undefined

/** Navigates the app mounted by the last renderAt call, keeping its signed-in session. */
function renderAgainAt(path: string) {
  void currentRouter?.navigate(path)
}

function renderAt(path: string) {
  const router = createMemoryHistory(path)
  currentRouter = router
  render(
    // Fresh placeholder accounts per test, so a password changed in one test doesn't leak.
    <AppProviders auth={createMockAuthService()}>
      <MemoryApp history={router} />
    </AppProviders>,
  )
  return router
}

describe('home', () => {
  it.each([
    ['live', 'Everyday Classics.', 'All eight pieces'],
    ['teaser', 'Thursday, 18:00.', 'What’s under the cloth'],
    ['early-access', 'Drop 04 is open to the list.', 'Drop 04'],
    ['recap', 'Now in their hands.', 'What sold'],
  ])('renders the %s phase', (phase, heroTitle, sectionTitle) => {
    renderAt(`/?phase=${phase}`)
    expect(screen.getByRole('heading', { level: 1, name: heroTitle })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: sectionTitle })).toBeInTheDocument()
  })

  it('steps through the drop’s lots on the hero, from the arrows or the strip', async () => {
    renderAt('/?phase=live')
    expect(screen.getByText('Featured · 1 of 8')).toBeInTheDocument()
    expect(screen.getAllByText(/Closes Sunday, 23:59/).length).toBeGreaterThan(0)

    await userEvent.click(screen.getByRole('button', { name: 'Next piece' }))
    expect(screen.getByText('Featured · 2 of 8')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Previous piece' }))
    await userEvent.click(screen.getByRole('button', { name: 'Previous piece' }))
    expect(screen.getByText('Featured · 8 of 8')).toBeInTheDocument()

    const lots = screen.getByRole('list', { name: 'Lots' })
    await userEvent.click(
      within(lots).getByRole('button', { name: 'Feature Datejust 36, Jubilee' }),
    )
    expect(screen.getByText('Featured · 3 of 8')).toBeInTheDocument()
  })

  it('opens one promise at a time', async () => {
    renderAt('/?phase=live')
    expect(screen.getByRole('heading', { name: 'Authenticated by LegitApp.' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Open Across the US/ }))
    expect(
      screen.getByRole('heading', { name: 'Ships within the United States.' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Authenticated by LegitApp.' }),
    ).not.toBeInTheDocument()
  })
})

describe('shop', () => {
  it('leads with the open drop, then the vault', () => {
    renderAt('/shop')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Drop 03 · Everyday Classics' }),
    ).toBeInTheDocument()
    expect(screen.getByText('6 of 8 pieces left')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The rest of the vault' })).toBeInTheDocument()
  })

  it('shows eight vault pieces first, 24 more at a time, and remembers the page in the URL', async () => {
    const router = renderAt('/shop')
    const vault = screen.getByRole('region', { name: 'The rest of the vault' })
    expect(within(vault).getAllByRole('article')).toHaveLength(8)
    // Phones: "Showing 8 of N" over a full-width button (Figma 02 · Shop states · mobile).
    expect(within(vault).getByText(/^Showing 8 of \d+$/)).toBeInTheDocument()

    await userEvent.click(within(vault).getByRole('button', { name: /^Show \d+ more$/ }))
    expect(within(vault).getAllByRole('article').length).toBeGreaterThan(8)
    expect(router.state.location.search).toBe('?show=32')
  })

  it('offers a way out when filters match nothing', async () => {
    renderAt('/shop?designer=Herm%C3%A8s&price=under-1000')
    expect(screen.getByRole('heading', { name: 'Nothing matches, yet.' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Clear all filters/ }))
    expect(screen.queryByRole('heading', { name: 'Nothing matches, yet.' })).not.toBeInTheDocument()
  })

  it('magnifies a vault photo under the mouse, and the photo still opens the piece', () => {
    renderAt('/shop')
    const vault = screen.getByRole('region', { name: 'The rest of the vault' })
    const card = within(vault).getAllByRole('article')[0] as HTMLElement
    const photoLink = card.querySelector('a[aria-hidden]') as HTMLAnchorElement
    expect(photoLink.getAttribute('href')).toMatch(/^\/piece\//)

    fireEvent.pointerMove(photoLink.firstElementChild as HTMLElement, {
      pointerType: 'mouse',
      clientX: 50,
      clientY: 50,
    })
    expect(within(card).getByTestId('zoom-lens')).toBeInTheDocument()
  })
})

describe('bag', () => {
  it('lists the pieces and keeps the header count in sync', async () => {
    renderAt('/bag')
    expect(screen.getByRole('heading', { level: 1, name: 'Your bag' })).toBeInTheDocument()
    // Desktop text link and phone bag icon both carry the count.
    expect(screen.getAllByRole('link', { name: 'Bag (2)' })).toHaveLength(2)

    const [first] = screen.getAllByRole('button', { name: 'Remove' })
    await userEvent.click(first!)
    // Desktop text link and phone bag icon both carry the count.
    expect(screen.getAllByRole('link', { name: 'Bag (1)' })).toHaveLength(2)
  })

  it('asks for a delivery method before checkout', async () => {
    renderAt('/bag')
    await userEvent.click(screen.getByRole('button', { name: 'Checkout' }))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Choose how you’d like to receive your pieces.',
    )
  })
})

/** Signs in the demo member (placeholder accounts take any password of 8+ characters). */
async function signInThroughForm(
  email = 'amara.bello@example.com',
  password = 'a-long-passphrase',
) {
  const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(dialog).getByLabelText('Email'), email)
  await userEvent.type(within(dialog).getByLabelText('Password'), password)
  await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
}

/** Types a 6-digit code into the boxes of the open dialog. */
async function enterCode(code: string) {
  await userEvent.type(within(screen.getByRole('dialog')).getByLabelText('Digit 1'), code)
}

describe('account', () => {
  it('signs in over the page from “Sign in”, then shows the member chip', async () => {
    const router = renderAt('/shop')
    await userEvent.click(screen.getByRole('link', { name: 'Sign in' }))

    expect(router.state.location.search).toBe('?account=sign-in')
    expect(screen.getByText('Welcome back.')).toBeInTheDocument()
    await signInThroughForm()

    expect(router.state.location.pathname).toBe('/shop')
    expect(router.state.location.search).toBe('')
    expect(screen.getByRole('button', { name: 'Account menu for Amara Bello' })).toBeInTheDocument()
  })

  it('opens the account menu with roles and signs out', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    await userEvent.click(screen.getByRole('button', { name: 'Account menu for Amara Bello' }))

    const menu = screen.getByRole('dialog', { name: 'Account' })
    expect(within(menu).getByText('In use')).toBeInTheDocument()
    expect(within(menu).getByRole('button', { name: 'Switch' })).toBeInTheDocument()
    expect(within(menu).getByRole('link', { name: 'Set up' })).toBeInTheDocument()

    await userEvent.click(within(menu).getByRole('button', { name: 'Sign out' }))
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('shows a visitor what the vault holds, with no Sign in dialog of its own', async () => {
    const router = renderAt('/shop')
    await act(() => router.navigate('/my-vault'))

    // The lead, 8 Dec: the Vault tab should say what the vault is, not ask her to sign in.
    const main = screen.getByRole('main')
    expect(
      await within(main).findByRole('heading', {
        level: 1,
        name: 'Everything you own here, in one place.',
      }),
    ).toBeInTheDocument()
    for (const name of ['Your pieces', 'Their passports', 'Your orders', 'Receipts and returns']) {
      expect(within(main).getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
    expect(within(main).getByRole('link', { name: /How the vault works/ })).toHaveAttribute(
      'href',
      '/vault',
    )
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument()
    expect(router.state.location.search).toBe('')

    // Her own tap opens Sign in over the page, and she lands in her vault.
    await userEvent.click(within(main).getByRole('link', { name: 'Sign in' }))
    expect(router.state.location.pathname).toBe('/my-vault')
    await signInThroughForm()
    expect(router.state.location.pathname).toBe('/my-vault')
    expect(await screen.findByRole('heading', { level: 1, name: /, Amara.$/ })).toBeInTheDocument()
  })

  it('offers to create an account from the vault page', async () => {
    const router = renderAt('/my-vault')
    await userEvent.click(
      await within(screen.getByRole('main')).findByRole('link', { name: 'Create an account' }),
    )
    expect(router.state.location.pathname).toBe('/my-vault')
    expect(router.state.location.search).toBe('?account=join')
  })

  it('opens Sign in over other members-only pages, and leaves her there when she closes it', async () => {
    const router = renderAt('/shop')
    await act(() => router.navigate('/my-vault/profile'))

    const dialog = await screen.findByRole('dialog', { name: 'Sign in' })
    expect(router.state.location.pathname).toBe('/my-vault/profile')
    expect(router.state.location.search).toBe('?account=sign-in')

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(router.state.location.pathname).toBe('/my-vault/profile')
    expect(router.state.location.search).toBe('')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sign in to continue' }),
    ).toBeInTheDocument()

    // Closing it does not bring it back; her own tap does, and she lands back here.
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument()
    await userEvent.click(within(screen.getByRole('main')).getByRole('link', { name: 'Sign in' }))
    await signInThroughForm()
    expect(router.state.location.pathname).toBe('/my-vault/profile')
  })

  it('says when the password is wrong, in a band above the fields', async () => {
    renderAt('/?account=sign-in')
    const dialog = screen.getByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(dialog).getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.type(within(dialog).getByLabelText('Password'), 'short')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))

    expect(
      await within(dialog).findByText(/That email and password don’t match/),
    ).toBeInTheDocument()
    expect(within(dialog).getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
  })

  it('offers to create an account for an email it doesn’t know, keeping that email', async () => {
    const router = renderAt('/?account=sign-in')
    const dialog = screen.getByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(dialog).getByLabelText('Email'), 'nobody.yet@example.com')
    await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))

    expect(
      await within(dialog).findByText(/There’s no Samwab account for nobody.yet@example.com/),
    ).toBeInTheDocument()
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Create an account with this email' }),
    )

    expect(router.state.location.search).toBe('?account=join')
    const join = screen.getByRole('dialog', { name: 'Join Samwab' })
    expect(within(join).getByLabelText('Email')).toHaveValue('nobody.yet@example.com')
  })

  it('asks for the authenticator code when two-step is on', async () => {
    renderAt('/?account=sign-in')
    const dialog = screen.getByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(dialog).getByLabelText('Email'), 'two.step@example.com')
    await userEvent.type(within(dialog).getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }))

    const twoStep = await screen.findByRole('dialog', { name: 'Two-step sign-in' })
    expect(within(twoStep).queryByText(/Send a new code/)).not.toBeInTheDocument()
    await enterCode('000000')
    await userEvent.click(within(twoStep).getByRole('button', { name: 'Continue' }))
    expect(await within(twoStep).findByText(/That code doesn’t match/)).toBeInTheDocument()

    // Clear from the last box back, as a person pressing Backspace would.
    for (const box of within(twoStep).getAllByRole('textbox').reverse()) {
      await userEvent.clear(box)
    }
    await enterCode('123456')
    await userEvent.click(within(twoStep).getByRole('button', { name: 'Continue' }))
    expect(
      await screen.findByRole('button', { name: 'Account menu for Ada Obi' }),
    ).toBeInTheDocument()
  })
})

describe('forgot password', () => {
  it('resets with an emailed code and a new password, then signs in', async () => {
    renderAt('/?account=sign-in')
    const signIn = screen.getByRole('dialog', { name: 'Sign in' })
    await userEvent.type(within(signIn).getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.click(within(signIn).getByRole('button', { name: 'Forgot password?' }))

    // 1 · The email carries over.
    const start = screen.getByRole('dialog', { name: 'Reset your password' })
    expect(within(start).getByText('1 of 3')).toBeInTheDocument()
    expect(within(start).getByLabelText('Email')).toHaveValue('amara.bello@example.com')
    await userEvent.click(within(start).getByRole('button', { name: 'Send code' }))

    // 2 · A wrong code says so; a fresh one can be sent straight away.
    const check = await screen.findByRole('dialog', { name: 'Check your email' })
    expect(within(check).getByText(/Send a new code in \d:\d\d/)).toBeInTheDocument()
    await enterCode('000000')
    await userEvent.click(within(check).getByRole('button', { name: 'Continue' }))
    expect(await within(check).findByText(/That code doesn’t match/)).toBeInTheDocument()
    await userEvent.click(within(check).getByRole('button', { name: 'Send a new code' }))
    await enterCode('306144')
    await userEvent.click(within(check).getByRole('button', { name: 'Continue' }))

    // 3 · A new password that meets every rule, typed twice.
    const choose = await screen.findByRole('dialog', { name: 'Choose a new password' })
    const save = within(choose).getByRole('button', { name: 'Save new password' })
    await userEvent.type(within(choose).getByLabelText('Password'), 'gold2')
    expect(within(choose).getByText('Too short')).toBeInTheDocument()
    await userEvent.type(within(choose).getByLabelText('Password'), 'lantern')
    expect(within(choose).getByText('Strong')).toBeInTheDocument()
    await userEvent.type(within(choose).getByLabelText('Confirm password'), 'gold2lanterx')
    expect(within(choose).getByText('These don’t match yet.')).toBeInTheDocument()
    expect(save).toBeDisabled()
    await userEvent.clear(within(choose).getByLabelText('Confirm password'))
    await userEvent.type(within(choose).getByLabelText('Confirm password'), 'gold2lantern')
    expect(within(choose).getByText('Matches')).toBeInTheDocument()
    await userEvent.click(save)

    expect(await screen.findByText('Password changed.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Account menu for Amara Bello' })).toBeInTheDocument()
  })
})

describe('join Samwab', () => {
  it('confirms the email, then a password, and lands signed in; the rest waits in My Vault', async () => {
    const router = renderAt('/shop?account=join')
    const dialog = () => screen.getByRole('dialog')

    // 1 · Just the email.
    expect(within(dialog()).getByText('1 of 3')).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Email'), 'ngozi.okafor@example.com')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))

    // 2 · The code: a wrong one says so.
    expect(await screen.findByRole('dialog', { name: 'Check your email' })).toBeInTheDocument()
    await enterCode('000000')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Confirm' }))
    expect(await within(dialog()).findByText(/That code doesn’t match/)).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Send a new code' }))
    await enterCode('481920')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Confirm' }))

    // 3 · A password.
    expect(await screen.findByRole('dialog', { name: 'Create a password' })).toBeInTheDocument()
    expect(
      within(dialog()).getByText(/You’ll sign in with ngozi.okafor@example.com/),
    ).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Password'), 'quiet-gold-7')
    await userEvent.type(within(dialog()).getByLabelText('Confirm password'), 'quiet-gold-7')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Create account' }))

    // Signed in on the same page; no name yet, so the chip says "Account".
    expect(await screen.findByText('Welcome to Samwab.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/shop')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Account menu for/ })).toHaveTextContent('Account')

    // My Vault asks for the name (every price is in USD, so there is no market to pick).
    renderAgainAt('/my-vault')
    const profile = await screen.findByRole('region', { name: 'Finish your profile' })
    await userEvent.type(within(profile).getByLabelText('Name'), 'Ngozi Okafor')
    await userEvent.click(within(profile).getByRole('button', { name: 'Save' }))
    expect(
      await screen.findByRole('button', { name: 'Account menu for Ngozi Okafor' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Finish your profile' })).not.toBeInTheDocument()
  })

  it('can verify later, then verify from My Vault', async () => {
    renderAt('/?account=join')
    const dialog = () => screen.getByRole('dialog')
    await userEvent.type(within(dialog()).getByLabelText('Email'), 'tolu.ade@example.com')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Verify later' }))
    await userEvent.type(within(dialog()).getByLabelText('Password'), 'quiet-gold-7')
    await userEvent.type(within(dialog()).getByLabelText('Confirm password'), 'quiet-gold-7')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Your email isn’t verified yet.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Verify now' }))

    const verify = await screen.findByRole('region', { name: 'Verify your email' })
    await userEvent.type(within(verify).getByLabelText('Digit 1'), '520413')
    await userEvent.click(within(verify).getByRole('button', { name: 'Verify' }))
    expect(await screen.findByText('Email verified.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Finish your profile' })).toBeInTheDocument()
  })

  it('turns into “Welcome back?” for an email that has an account, and signs in instead', async () => {
    renderAt('/shop?account=join')
    await userEvent.type(screen.getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('dialog', { name: 'Welcome back?' })).toBeInTheDocument()
    expect(screen.getByText(/There’s already a Samwab account with this email/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in instead' }))

    const signIn = await screen.findByRole('dialog', { name: 'Sign in' })
    expect(within(signIn).getByLabelText('Email')).toHaveValue('amara.bello@example.com')
    await userEvent.type(within(signIn).getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(within(signIn).getByRole('button', { name: 'Continue' }))
    expect(
      await screen.findByRole('button', { name: 'Account menu for Amara Bello' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('joins with Google in one step, with a welcome naming the account', async () => {
    renderAt('/?account=join')
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))
    expect(await screen.findByText('Welcome to Samwab, Amara.')).toBeInTheDocument()
    expect(screen.getByText('Signed up with Google as amara.bello@gmail.com.')).toBeInTheDocument()
  })
})

describe('piece page', () => {
  it('shows the lot, the three numbered sections and other lots', () => {
    renderAt('/piece/kelly-28-gold-togo')
    expect(screen.getByRole('heading', { level: 1, name: 'Kelly 28' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Seven marks, each on the map' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How we arrived at $14,200' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Its record, and every hand it passed through' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Other lots in Drop 03' })).toBeInTheDocument()
  })

  it('explains on-arrival checks for partner-held pieces', () => {
    renderAt('/piece/datejust-36-jubilee')
    expect(
      screen.getByRole('heading', { name: 'Its record, and who checks it' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Verification pending')).toBeInTheDocument()
  })

  it('offers no Buy on a seller’s bag until seller shipping opens, and says why', () => {
    renderAt('/piece/datejust-36-jubilee')
    expect(screen.getByText('Not on sale online yet.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Buy now/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add to bag' })).not.toBeInTheDocument()
  })

  it('keeps Buy on a vault piece', () => {
    renderAt('/piece/constance-24-etoupe')
    expect(screen.queryByText('Not on sale online yet.')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Buy now/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add to bag' })).toBeInTheDocument()
  })

  it('shows the shipping notice for exotic pieces', () => {
    renderAt('/piece/arco-tote-cognac')
    expect(screen.getByRole('note')).toHaveTextContent(/Ships within the United States only/)
  })
})

describe('checkout', () => {
  it('takes a member from bag to a confirmed order, and empties the bag', async () => {
    const router = renderAt('/sign-in')
    await signInThroughForm()
    await router.navigate('/checkout')

    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pay $25,150' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: /Collect from the vault/ }))
    expect(screen.getByRole('button', { name: 'Pay $23,100 + tax' })).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Card number'), '4242 4242 4242 4242')
    await userEvent.type(screen.getByLabelText('MM / YY'), '12 / 29')
    await userEvent.type(screen.getByLabelText('CVC'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Pay $23,100 + tax' }))

    expect(await screen.findByRole('heading', { name: 'Thank you, Amara.' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/orders/2611-0043')
  })

  it('opens the receipt for the design order', () => {
    renderAt('/orders/2611-0042/receipt')
    expect(screen.getByRole('heading', { name: 'Receipt' })).toBeInTheDocument()
    expect(screen.getByText('$25,150.00 USD')).toBeInTheDocument()
  })
})

describe('message previews (development only)', () => {
  it('shows all six emails and their WhatsApp versions', async () => {
    renderAt('/dev/notifications')
    expect(await screen.findByRole('heading', { name: 'Emails and WhatsApp' })).toBeInTheDocument()
    expect(screen.getAllByTitle(/\(email\)$/)).toHaveLength(6)
    expect(screen.getAllByRole('link', { name: 'Track the order' })).toHaveLength(2)
  })
})

describe('custody record', () => {
  it('lists every hand-over and filters by kind', async () => {
    renderAt('/verify/kelly-28-gold-togo')
    expect(
      screen.getByRole('heading', { name: 'Custody record · Hermès Kelly 28' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Seal 004201 closed in front of the owner')).toBeInTheDocument()
    expect(screen.getByText('Packed for its buyer')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Checks · 3' }))
    expect(screen.queryByText('Seal 004201 closed in front of the owner')).not.toBeInTheDocument()
    expect(screen.getByText('Certificate E-48213')).toBeInTheDocument()
  })
})

describe('order tracking', () => {
  it('finds an order by number and email, piece by piece', async () => {
    renderAt('/track')
    await userEvent.type(screen.getByLabelText('Order number'), '2611-0042')
    await userEvent.type(screen.getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Find it' }))

    expect(screen.getByRole('heading', { level: 1, name: 'Order 2611-0042' })).toBeInTheDocument()
    expect(screen.getByText('Ready to collect', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByText('On its way to Vault 1')).toBeInTheDocument()
  })

  it('says so when the email does not match', () => {
    renderAt('/track?order=2611-0042&email=someone@else.com')
    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t find that order')
  })
})

describe('my vault', () => {
  it('lists her pieces, counts where they are, and links "Book your courier" to the courier page', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault')

    expect(
      await screen.findByText('Two pieces in your name.', { exact: false }),
    ).toBeInTheDocument()
    expect(screen.getByText('In Vault 1 · shelf 14-B, kept for you')).toBeInTheDocument()
    expect(screen.getByText('Vault 1 · shelf 14-B')).toBeInTheDocument()
    expect(screen.queryByText('Being checked')).not.toBeInTheDocument()
    expect(screen.queryByText('Selling')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Book your courier' })).toHaveAttribute(
      'href',
      '/orders/2611-0042/courier',
    )
  })

  it('opens "Book your courier" with the vault, its hours and the form', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/orders/2611-0042/courier')
    expect(
      await screen.findByRole('heading', { name: 'Has your courier been booked?' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Collection hours')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save booking' })).toBeInTheDocument()
  })
})

describe('your account', () => {
  it('edits her address, and asks before removing it', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/account')

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }))
    const line1 = screen.getByLabelText('Address')
    await userEvent.clear(line1)
    await userEvent.type(line1, '14 Admiralty Way')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText(/14 Admiralty Way/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Remove' }))
    const ask = screen.getByRole('alertdialog', { name: 'Remove this address?' })
    expect(ask).toHaveTextContent('Past orders keep their copy.')
    await userEvent.click(within(ask).getByRole('button', { name: 'Keep it' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })
})

describe('buyer to verify', () => {
  it('confirms after three yeses', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault/gold-link-bracelet/verify')

    await userEvent.click(await screen.findByRole('button', { name: 'Yes, it matches' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, it matches' }))
    await userEvent.click(screen.getByRole('button', { name: 'Yes, it works' }))
    expect(screen.getByRole('heading', { name: 'It’s yours.' })).toBeInTheDocument()
  })

  it('starts a return to the seller when something differs', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault/gold-link-bracelet/verify')

    await userEvent.click(await screen.findByRole('button', { name: 'No, it doesn’t' }))
    await userEvent.type(screen.getByLabelText('In a sentence or two'), 'The clasp is different.')
    await userEvent.click(screen.getByRole('button', { name: 'Send it back' }))
    expect(screen.getByRole('heading', { name: 'We’ve told the seller.' })).toBeInTheDocument()
  })
})

describe('returns', () => {
  it('starts a change-of-mind return in three questions', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault/kelly-28-gold-togo/return')

    expect(
      await screen.findByRole('heading', { name: 'Why are you sending it back?' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByRole('heading', { name: 'Is it as it arrived?' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByRole('heading', { name: 'How will it get back to us?' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Start the return' }))
    expect(screen.getByRole('heading', { name: 'Return started.' })).toBeInTheDocument()
  })

  it('sends a not-as-described claim with a description', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault/kelly-28-gold-togo/return')

    await userEvent.click(await screen.findByRole('radio', { name: /It isn’t as described/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByRole('heading', { name: 'Show us what’s different.' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next question' }))
    await userEvent.type(
      screen.getByLabelText('In a sentence or two'),
      'A mark on the front corner.',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Send the claim' }))
    expect(screen.getByRole('heading', { name: 'Claim sent.' })).toBeInTheDocument()
  })
})

describe('verify a piece', () => {
  it.each([
    ['0042 17', 'Hermès Kelly 28'],
    ['0042 71', 'We can’t find Nº 0042 71.'],
    ['0038 22', 'We couldn’t verify this piece, so we returned it to its owner.'],
    ['0045 12', 'Hermès Garden Party 36 · sold in Drop 03.'],
  ])('checks Nº %s', async (number, heading) => {
    renderAt('/verify')
    await userEvent.type(screen.getByLabelText('Passport number or code'), number)
    await userEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument()
  })

  it('explains a tag that does not match the piece', async () => {
    renderAt('/verify?n=004217')
    await userEvent.click(screen.getByRole('button', { name: 'It doesn’t match what I’m holding' }))
    expect(
      screen.getByRole('heading', { name: 'This Nº belongs to a Hermès Kelly 28.' }),
    ).toBeInTheDocument()
  })
})

describe('trust centre', () => {
  it.each([
    ['how-we-check', 'How we check every piece.'],
    ['grading', 'Grading scale, New to Fair.'],
    ['returns', 'Returns.'],
    ['channels', 'Official channels.'],
    ['not-affiliated', 'Not affiliated with any house.'],
  ])('renders %s with links to the other topics', (topic, title) => {
    renderAt(`/trust/${topic}`)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'More from the trust centre' })).toBeInTheDocument()
  })
})

describe('sell a piece', () => {
  it('opens the desk, and starts a bag in the sell flow', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/sell')

    expect(await screen.findByRole('heading', { level: 1, name: /, Amara.$/ })).toBeInTheDocument()
    expect(screen.getByText(/Needs you · an offer on Lady Dior Medium/)).toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()

    for (const link of screen.getAllByRole('link', { name: 'Send a piece in' })) {
      expect(link).toHaveAttribute('href', '/sell/new')
    }
    await userEvent.click(screen.getAllByRole('link', { name: 'Send a piece in' }).at(-1)!)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'What are you selling?' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Send a piece in', current: 'page' }),
    ).toBeInTheDocument()
  })
})

describe('Sell with us: Figma S1 "Sell entry"', () => {
  it('explains selling to visitors, with sign in to start or create an account', async () => {
    renderAt('/sell-with-us')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Sell your bag with Samwab.' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('You need a Samwab account to sell. It takes a minute.'),
    ).toBeInTheDocument()
    const how = screen.getByRole('region', { name: 'How selling works' })
    expect(within(how).getByText('Photograph it')).toBeInTheDocument()
    expect(within(how).getByText(/Our fee is 25% when it sells/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sign in to start' })).toHaveAttribute(
      'href',
      '/sell-with-us?account=sign-in',
    )
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/sell-with-us?account=join',
    )
    expect(
      screen.getByText('Bags only for now. Watches and jewellery are coming.'),
    ).toBeInTheDocument()
  })

  it('sends signed-out visitors from the selling desk to it, with no sign-in wall', async () => {
    renderAt('/sell')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Sell your bag with Samwab.' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('tells a signed-in member she is all set, and starts a bag', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/sell-with-us')
    expect(
      await screen.findByText(
        'You’re all set. We save your draft as you go, so you can stop and come back.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Start selling' })).toHaveAttribute('href', '/sell/new')
    expect(screen.getByRole('link', { name: 'How fees work' })).toHaveAttribute('href', '#fees')
  })
})

describe('becoming a seller and a bidder', () => {
  it('walks the seller onboarding to the stamp', async () => {
    resetProfileService() // two-step starts off, whatever ran before
    resetPlaceholderSell() // and no payout account yet (F24)
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/become-seller')

    // The same story as the public Sell with us page (F17): photos at home, no vault, no drop.
    expect(await screen.findByText('Photograph it')).toBeInTheDocument()
    expect(screen.queryByText('Send it in, insured')).not.toBeInTheDocument()
    expect(screen.queryByText('It joins a drop')).not.toBeInTheDocument()

    await userEvent.click(await screen.findByRole('button', { name: 'Start · about 2 minutes' }))
    expect(screen.getByRole('heading', { name: 'Confirm it’s you' })).toBeInTheDocument()
    // F25: step 1 is her real ID check (E59), on Stripe's page now, or later.
    await userEvent.click(
      await screen.findByRole('button', { name: 'Confirm it’s you with Stripe' }),
    )
    expect(
      await screen.findByText(
        'Stripe is checking your ID. This usually takes a few minutes; you can carry on.',
      ),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    // F24: step 2 is her real payout account (E58): Stripe now, or later when she lists.
    expect(screen.getByRole('heading', { name: 'Where we pay you' })).toBeInTheDocument()
    await userEvent.click(await screen.findByRole('button', { name: 'Set up with Stripe' }))
    expect(
      await screen.findByText('Stripe is checking your bank account. You can carry on.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    // Her real authenticator: a key from the API, and a wrong code is refused.
    expect(await screen.findByText(/JBSW/)).toBeInTheDocument()
    expect(screen.queryByText(/Text message to/)).not.toBeInTheDocument()
    const typeCode = async (code: string) => {
      const digits = within(screen.getByRole('group', { name: 'Code from the app' })).getAllByRole(
        'textbox',
      )
      for (const [index, digit] of [...code].entries()) {
        await userEvent.clear(digits[index] as HTMLElement)
        await userEvent.type(digits[index] as HTMLElement, digit)
      }
    }
    await typeCode('000000')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    if (await screen.findByLabelText('Your password').catch(() => null)) {
      await userEvent.type(screen.getByLabelText('Your password'), 'placeholder-pass')
      await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    }
    expect(await screen.findByText('That code isn’t right. Please try again.')).toBeInTheDocument()
    await typeCode('123456')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(
      await screen.findByRole('heading', { name: 'You’re a seller, Amara' }),
    ).toBeInTheDocument()
    expect(screen.getByText('On · authenticator app')).toBeInTheDocument()
    // F20a: this went to /sell/piece, a page F18 removed (a 404 on the live site).
    expect(screen.getByRole('link', { name: 'Sell your first piece' })).toHaveAttribute(
      'href',
      '/sell/new',
    )
  })

  it('sends members without bidding to set it up, then opens the bid room', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/bid')

    expect(await screen.findByRole('heading', { name: 'Bid in drops' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Start · about 1 minute' }))
    await userEvent.click(screen.getByRole('button', { name: 'Confirm card' }))
    expect(screen.getByRole('heading', { name: 'You can bid, Amara' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Go to your bids' }))
    expect(await screen.findByRole('heading', { name: 'Birkin 30, Noir Togo' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Place bid · $18,600' }))
    expect(screen.getByRole('status')).toHaveTextContent('13 bids · you are leading')
  })
})

describe('utility pages', () => {
  it.each([
    ['/vault', 'Where every piece waits.'],
    ['/journal', 'How to read a Kelly’s date stamp.'],
    ['/terms', 'Terms and policies.'],
    ['/list', 'See every drop 24 hours early.'],
  ])('renders %s', async (path, title) => {
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('shows service status, as the server checked it (F36)', async () => {
    renderAt('/status')
    expect(await screen.findByText('4/4')).toBeInTheDocument()
  })

  it('opens the concierge drawer over the current page', async () => {
    const router = renderAt('/shop')
    await userEvent.click(screen.getAllByRole('link', { name: 'Concierge on WhatsApp' })[0]!)
    expect(screen.getByRole('dialog', { name: 'Talk to a person.' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/shop')
  })

  it('searches pieces and opens a passport from six digits', async () => {
    const router = renderAt('/')
    await userEvent.click(
      screen.getAllByRole('button', { name: /Search pieces, houses or a passport/ })[0]!,
    )
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'Kelly')
    expect(
      within(screen.getByRole('dialog', { name: 'Search' })).getByRole('link', {
        name: /Kelly 28, Gold Togo/,
      }),
    ).toBeInTheDocument()

    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), '004217{Enter}')
    expect(router.state.location.pathname).toBe('/verify')
  })
})

describe('unavailable pieces', () => {
  it('shows "Sold." for a sold piece, with pieces still in the vault', () => {
    renderAt('/piece/garden-party-36-toile')
    expect(
      screen.getByRole('heading', { name: 'The Garden Party 36 has found a home.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'In the vault now' })).toBeInTheDocument()
  })
})

describe('main navigation', () => {
  const shopLink = () =>
    within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Shop' })

  it('"Shop" leads to the Shop page and is highlighted there', () => {
    renderAt('/shop')
    expect(shopLink()).toHaveAttribute('href', '/shop')
    expect(shopLink()).toHaveClass('border-ink')
  })

  it('"Shop" is not highlighted on the homepage', () => {
    renderAt('/')
    expect(shopLink()).not.toHaveClass('border-ink')
  })

  it('nothing in the shop page links to the homepage, except the logo and the Home tab', () => {
    renderAt('/shop')
    const tabs = screen.getByRole('navigation', { name: 'Tabs' })
    expect(within(tabs).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    const homeLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === '/' && !tabs.contains(link))
    expect(homeLinks.map((link) => link.getAttribute('aria-label'))).toEqual(['Samwab home'])
  })

  it('"+ N more in this drop" reveals the rest of the drop on the Shop page', async () => {
    const router = renderAt('/shop')
    const showcase = screen.getByRole('region', { name: 'Drop 03 pieces' })
    // The computer grid (the phone carousel is the list named "…, swipe for more").
    const grid = within(showcase)
      .getAllByRole('list')
      .find((list) => !list.hasAttribute('aria-label')) as HTMLElement
    expect(within(grid).getAllByRole('listitem')).toHaveLength(3)

    await userEvent.click(within(showcase).getByRole('button', { name: '+ 5 more in this drop' }))
    expect(within(grid).getAllByRole('listitem')).toHaveLength(8)
    expect(router.state.location.pathname).toBe('/shop')
  })

  it('swipes through the drop one piece at a time on phones, and links to all of them', () => {
    renderAt('/shop')
    const carousel = screen.getByRole('list', { name: 'Drop 03, swipe for more' })
    expect(within(carousel).getAllByRole('listitem')).toHaveLength(8)
    expect(within(carousel).getByRole('listitem', { name: '1 of 8' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all 8 in Drop 03' })).toHaveAttribute(
      'href',
      '/#drop',
    )
  })
})

describe('fallback', () => {
  it('renders the not-found page for unknown paths', () => {
    renderAt('/does-not-exist')
    expect(
      screen.getByRole('heading', { name: 'This page isn’t in the vault.' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })
})
