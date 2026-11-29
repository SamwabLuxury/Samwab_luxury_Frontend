import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppProviders } from '@/app/providers/AppProviders'
import { BAG_KEY } from '@/features/bag'
import { appRoutes } from './routes'

let currentRouter: ReturnType<typeof createMemoryRouter> | undefined

/** Navigates the app mounted by the last renderAt call, keeping its signed-in session. */
function renderAgainAt(path: string) {
  void currentRouter?.navigate(path)
}

/** Puts pieces in the bag kept on this browser, before the app is mounted. */
function fillBag(...itemIds: string[]) {
  localStorage.setItem(BAG_KEY, JSON.stringify({ itemIds, savedIds: [] }))
}

function renderAt(path: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  currentRouter = router
  render(
    <AppProviders>
      <RouterProvider router={router} />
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
})

describe('home hero', () => {
  it('rolls the real pieces past, each opening its page, and can be paused', async () => {
    renderAt('/')
    const strip = screen.getByRole('list', { name: 'Pieces in this drop' })
    expect(within(strip).getAllByRole('link')).toHaveLength(8)
    expect(within(strip).getByRole('link', { name: /Alma BB/ })).toHaveAttribute(
      'href',
      '/piece/alma-bb-red-vernis',
    )
    expect(
      screen.getByRole('img', { name: 'Samwab Luxury, vintage bags and accessories' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Roll the Samwab Luxury emblem' }))
    await userEvent.click(screen.getByRole('button', { name: 'Pause animation' }))
    expect(strip.parentElement).not.toHaveClass('marquee')
    expect(screen.getByRole('button', { name: 'Play animation' })).toBeInTheDocument()
  })

  it('shows what Samwab does, scene by scene', async () => {
    renderAt('/')
    const open = (name: string) => userEvent.click(screen.getByRole('tab', { name }))

    await open('Featured pieces')
    const panel = screen.getByRole('tabpanel', { name: 'Featured pieces' })
    expect(within(panel).getByRole('heading', { name: 'Alma BB, red Vernis' })).toBeInTheDocument()
    await userEvent.click(within(panel).getByRole('button', { name: 'Next' }))
    expect(within(panel).getByRole('heading', { name: 'Saddle bag, Oblique' })).toBeInTheDocument()
    expect(within(panel).getByRole('link', { name: 'See this piece' })).toHaveAttribute(
      'href',
      '/piece/saddle-bag-oblique',
    )

    await open('Worldwide')
    const worldwide = screen.getByRole('tabpanel', { name: 'Worldwide' })
    await userEvent.click(within(worldwide).getByRole('button', { name: 'London' }))
    expect(
      screen.getByRole('img', { name: /routes from Illinois to 10 cities.*London highlighted/ }),
    ).toBeInTheDocument()

    await open('24-hour returns')
    const slider = screen.getByRole('slider')
    expect(screen.getByRole('img', { name: '18 hours left to return' })).toBeInTheDocument()
    fireEvent.change(slider, { target: { value: '25' } })
    expect(screen.getByText('The return window has closed.')).toBeInTheDocument()
  })

  it('moves on when a scene’s time is up, and by arrow key', async () => {
    renderAt('/')
    const tab = (name: string) => screen.getByRole('tab', { name })
    // jsdom has no AnimationEvent, so React listens for the prefixed name here.
    fireEvent(
      tab('The drop').querySelector('.scene-timer')!,
      new Event('webkitAnimationEnd', { bubbles: true }),
    )
    expect(tab('Featured pieces')).toHaveAttribute('aria-selected', 'true')
    tab('Featured pieces').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Authenticated')).toHaveFocus()
    expect(tab('Authenticated')).toHaveAttribute('aria-selected', 'true')
  })
})

describe('coming soon', () => {
  it('lets visitors try what’s next, marked as examples', async () => {
    renderAt('/')
    const section = screen.getByRole('region', { name: 'Where Samwab is going next' })
    const open = async (name: string) => {
      await userEvent.click(within(section).getByRole('tab', { name }))
      return within(screen.getByRole('tabpanel', { name }))
    }
    expect(within(section).getAllByText(/^Coming soon/).length).toBeGreaterThan(1)

    const auction = await open('Auctions')
    expect(auction.getByText('Example auction')).toBeInTheDocument()
    await userEvent.click(auction.getByRole('button', { name: 'Try a bid of $1,100' }))
    expect(auction.getByText('$1,100')).toBeInTheDocument()

    const consign = await open('Consignment')
    await userEvent.click(consign.getByRole('button', { name: 'You’re paid' }))
    expect(consign.getByRole('status')).toHaveTextContent('After the return window closes.')

    const match = await open('Nearest match')
    expect(match.getByRole('status')).toHaveTextContent('Nearest example buyer: New York')
    await userEvent.click(match.getByRole('button', { name: 'Accra' }))
    expect(match.getByRole('status')).toHaveTextContent('Nearest example buyer: Lagos')
  })
})

describe('shop', () => {
  it('leads with the open drop, then the vault', () => {
    renderAt('/shop')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Drop 03 · Everyday Classics' }),
    ).toBeInTheDocument()
    expect(screen.getByText('8 of 8 pieces left')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'The rest of the vault' })).toBeInTheDocument()
  })

  it('shows four vault pieces at a time and remembers the page in the URL', async () => {
    const router = renderAt('/shop')
    const vault = screen.getByRole('region', { name: 'The rest of the vault' })
    expect(within(vault).getAllByRole('article')).toHaveLength(4)

    await userEvent.click(within(vault).getByRole('button', { name: /^Show 4 more/ }))
    expect(within(vault).getAllByRole('article')).toHaveLength(8)
    expect(router.state.location.search).toBe('?show=8')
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
  it('starts empty, and keeps what was added after a reload', async () => {
    renderAt('/piece/garden-dionysus-mini')
    expect(screen.getByRole('link', { name: 'Bag (0)' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Add to bag' }))
    cleanup()
    renderAt('/bag')
    expect(screen.getByRole('link', { name: 'Bag (1)' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Garden Dionysus mini chain bag' }),
    ).toBeInTheDocument()
  })

  it('lists the pieces and keeps the header count in sync', async () => {
    fillBag('alma-bb-red-vernis', 'saddle-bag-oblique')
    renderAt('/bag')
    expect(screen.getByRole('heading', { level: 1, name: 'Your bag' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bag (2)' })).toBeInTheDocument()

    const [first] = screen.getAllByRole('button', { name: 'Remove' })
    await userEvent.click(first!)
    expect(screen.getByRole('link', { name: 'Bag (1)' })).toBeInTheDocument()
  })

  it('offers only the member’s own courier', () => {
    fillBag('alma-bb-red-vernis')
    renderAt('/bag')
    expect(screen.getByText('Send your own courier')).toBeInTheDocument()
    expect(screen.queryByText(/Collect from the vault/)).not.toBeInTheDocument()
  })
})

/** Signs in the demo member (placeholder accounts take any password of 8+ characters). */
async function signInThroughForm(
  email = 'amara.bello@example.com',
  password = 'a-long-passphrase',
) {
  await userEvent.type(screen.getByLabelText('Email'), email)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
  await screen.findByRole('button', { name: /^Account menu for/ })
}

describe('account', () => {
  it('shows "Sign in" to visitors, then the member chip after signing in with a password', async () => {
    const router = renderAt('/shop')
    expect(screen.queryByText('Amara Bello')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Sign in' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in' })).toBeInTheDocument()
    await signInThroughForm()

    expect(router.state.location.pathname).toBe('/shop')
    expect(screen.getByRole('button', { name: 'Account menu for Amara Bello' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument()
  })

  it('opens the account menu and signs out', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    await userEvent.click(screen.getByRole('button', { name: 'Account menu for Amara Bello' }))

    const menu = screen.getByRole('dialog', { name: 'Account' })
    expect(within(menu).getByRole('link', { name: 'Track an order' })).toBeInTheDocument()

    await userEvent.click(within(menu).getByRole('button', { name: 'Sign out' }))
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('sends visitors to sign in before My Vault, then shows it', async () => {
    renderAt('/my-vault')
    await signInThroughForm()
    expect(screen.getByRole('heading', { level: 1, name: /, Amara.$/ })).toBeInTheDocument()
    expect(screen.getByText('Kelly 28, Gold Togo')).toBeInTheDocument()
  })

  it('says when the password is wrong', async () => {
    renderAt('/sign-in')
    await userEvent.type(screen.getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'short')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText(/That email and password don’t match/)).toBeInTheDocument()
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
  })

  it('offers to create an account for an email it doesn’t know, starting with that email', async () => {
    const router = renderAt('/sign-in')
    await userEvent.type(screen.getByLabelText('Email'), 'nobody.yet@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(
      await screen.findByRole('heading', { name: 'We couldn’t find that account' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Create an account with this email' }))

    expect(router.state.location.search).toBe('?join=open')
    const join = screen.getByRole('dialog', { name: 'Join Samwab' })
    expect(within(join).getByLabelText('Email')).toHaveValue('nobody.yet@example.com')
  })
})

describe('join Samwab', () => {
  it('confirms the email before the password, then the details, and lands signed in', async () => {
    const router = renderAt('/shop?join=open')
    const dialog = () => screen.getByRole('dialog')

    // 1 · Just the email; no password yet.
    expect(within(dialog()).getByText('1 of 5')).toBeInTheDocument()
    expect(within(dialog()).queryByLabelText('Password')).not.toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Email'), 'ngozi.okafor@example.com')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))

    // 2 · The emailed code; a wrong one says so and counts down.
    expect(await screen.findByRole('dialog', { name: 'Check your email' })).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Digit 1'), '000000')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Confirm' }))
    expect(
      await within(dialog()).findByText(/That code doesn’t match.*2 tries left/),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Send a new code' }))
    expect(within(dialog()).getByText('A new code is on its way.')).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Digit 1'), '481920')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Confirm' }))

    // 3 · With the email confirmed, a password, typed twice.
    expect(await screen.findByRole('dialog', { name: 'Create a password' })).toBeInTheDocument()
    expect(within(dialog()).getByText('3 of 5')).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Password'), 'quiet-gold-lantern')
    await userEvent.type(within(dialog()).getByLabelText('Confirm password'), 'quiet-gold-lanter')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))
    expect(within(dialog()).getByText('The passwords don’t match.')).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('Confirm password'), 'n')
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))

    // 4 · Names, and Nigeria is priced in dollars too.
    expect(
      await screen.findByRole('dialog', { name: 'What should we call you?' }),
    ).toBeInTheDocument()
    await userEvent.type(within(dialog()).getByLabelText('First name'), 'Ngozi')
    await userEvent.type(within(dialog()).getByLabelText('Last name'), 'Okafor')
    await userEvent.click(within(dialog()).getByLabelText('Nigeria · USD'))
    expect(within(dialog()).getByText(/Prices in US dollars/)).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByLabelText('International · USD'))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Continue' }))

    // 5 · Houses are optional; the terms are not.
    expect(await screen.findByRole('dialog', { name: 'What draws your eye?' })).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Hermès' }))
    expect(within(dialog()).getByRole('button', { name: 'Hermès' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Create my account' }))
    expect(
      within(dialog()).getByText('Please agree to the Terms to create your account.'),
    ).toBeInTheDocument()
    await userEvent.click(within(dialog()).getByLabelText(/I agree to the/))
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Create my account' }))

    // Back on the page, signed in.
    expect(await screen.findByText('Welcome, Ngozi. Your account is ready.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/shop')
    expect(
      screen.getByRole('button', { name: 'Account menu for Ngozi Okafor' }),
    ).toBeInTheDocument()
  })

  it('turns into “Welcome back?” for an email that has an account, and signs in on the spot', async () => {
    renderAt('/shop?join=open')
    await userEvent.type(screen.getByLabelText('Email'), 'amara.bello@example.com')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))

    expect(await screen.findByRole('dialog', { name: 'Welcome back?' })).toBeInTheDocument()
    expect(
      screen.getByText('There’s already a Samwab account with this email.'),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sign in instead' }))
    await userEvent.type(screen.getByLabelText('Password'), 'a-long-passphrase')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(
      await screen.findByRole('button', { name: 'Account menu for Amara Bello' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('skips the email steps when joining with Google, with the name filled in', async () => {
    renderAt('/?join=open')
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))

    const dialog = await screen.findByRole('dialog', { name: 'What should we call you?' })
    expect(within(dialog).getByText('2 of 3')).toBeInTheDocument()
    expect(
      within(dialog).getByText(/Signed in with Google as amara.bello@gmail.com/),
    ).toBeInTheDocument()
    expect(within(dialog).getByLabelText('First name')).toHaveValue('Amara')
  })
})

describe('piece page', () => {
  it('shows the lot, the three numbered sections and other pieces', () => {
    renderAt('/piece/kelly-28-gold-togo')
    expect(screen.getByRole('heading', { level: 1, name: 'Kelly 28' })).toBeInTheDocument()
    expect(screen.getByText(/It isn’t for sale/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add to bag' })).not.toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Seven marks, each on the map' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How we arrived at $14,200' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Its record, and every hand it passed through' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'More from the vault' })).toBeInTheDocument()
  })

  it('explains on-arrival checks for partner-held pieces', () => {
    renderAt('/piece/datejust-36-jubilee')
    expect(
      screen.getByRole('heading', { name: 'Its record, and who checks it' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Verification pending')).toBeInTheDocument()
  })

  it('shows the shipping notice for exotic pieces', () => {
    renderAt('/piece/arco-tote-cognac')
    expect(screen.getByRole('note')).toHaveTextContent(/Ships within Nigeria only/)
  })
})

describe('real stock', () => {
  it('shows the sheet’s details, and no passport or price claims it doesn’t have', () => {
    renderAt('/piece/alma-bb-red-vernis')
    expect(screen.getByRole('heading', { level: 1, name: 'Alma BB' })).toBeInTheDocument()
    expect(screen.getByText('23 × 17 × 11 cm')).toBeInTheDocument()
    expect(screen.getByText('SW-0002')).toBeInTheDocument()
    expect(screen.getByText('By LegitApp, before it was listed.')).toBeInTheDocument()
    expect(screen.getByText('Your courier collects it in Illinois, USA.')).toBeInTheDocument()
    expect(screen.queryByText('Fair price for this piece')).not.toBeInTheDocument()
    expect(screen.queryByText(/each on the map/)).not.toBeInTheDocument()
    expect(screen.queryByRole('article', { name: /^Passport/ })).not.toBeInTheDocument()
  })

  it('can be bought by shoppers in Nigeria', async () => {
    renderAt('/piece/lady-lock-python')
    await userEvent.click(screen.getByRole('button', { name: 'Change' }))
    expect(screen.getByText(/Shipping to: Nigeria/)).toBeInTheDocument()
    expect(screen.getByText('Available worldwide', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add to bag' })).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent(/Exotic skin/)
  })
})

describe('checkout', () => {
  beforeEach(() => fillBag('alma-bb-red-vernis', 'saddle-bag-oblique'))

  it('takes a member from bag to a confirmed order, and empties the bag', async () => {
    const router = renderAt('/sign-in')
    await signInThroughForm()
    await router.navigate('/checkout')

    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pay $5,117' })).toBeInTheDocument()

    expect(screen.queryByRole('radio', { name: /Collect from the vault/ })).not.toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Card number'), '4242 4242 4242 4242')
    await userEvent.type(screen.getByLabelText('MM / YY'), '12 / 29')
    await userEvent.type(screen.getByLabelText('CVC'), '123')
    await userEvent.click(screen.getByRole('button', { name: 'Pay $5,117' }))

    expect(await screen.findByRole('heading', { name: 'Thank you, Amara.' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/orders/2611-0043')
  })

  it('lets a guest join on the way to checkout, asks for an address, and delivers to it', async () => {
    const router = renderAt('/checkout')
    await userEvent.click(screen.getByRole('button', { name: 'Create an account' }))
    const dialog = () => within(screen.getByRole('dialog'))
    await userEvent.type(dialog().getByLabelText('Email'), 'ngozi@example.com')
    await userEvent.click(dialog().getByRole('button', { name: 'Continue' }))
    await userEvent.type(await dialog().findByLabelText('Digit 1'), '481920')
    await userEvent.click(dialog().getByRole('button', { name: 'Confirm' }))
    await userEvent.type(await dialog().findByLabelText('Password'), 'quiet-gold-lantern')
    await userEvent.type(dialog().getByLabelText('Confirm password'), 'quiet-gold-lantern')
    await userEvent.click(dialog().getByRole('button', { name: 'Continue' }))
    await userEvent.type(await dialog().findByLabelText('First name'), 'Ngozi')
    await userEvent.type(dialog().getByLabelText('Last name'), 'Okafor')
    await userEvent.click(dialog().getByLabelText('Nigeria · USD'))
    await userEvent.click(dialog().getByRole('button', { name: 'Continue' }))
    await userEvent.click(await dialog().findByLabelText(/I agree to the/))
    await userEvent.click(dialog().getByRole('button', { name: 'Create my account' }))

    expect(await screen.findByLabelText('Country')).toHaveValue('Nigeria')
    expect(router.state.location.pathname).toBe('/checkout')
    await userEvent.type(screen.getByLabelText('Card number'), '4242 4242 4242 4242')
    await userEvent.type(screen.getByLabelText('MM / YY'), '12 / 29')
    await userEvent.type(screen.getByLabelText('CVC'), '123')
    await userEvent.type(screen.getByLabelText('Address'), '   ')
    await userEvent.type(screen.getByLabelText('City'), 'Lekki')
    await userEvent.click(screen.getByRole('button', { name: 'Pay $4,700' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please add the address')

    await userEvent.type(screen.getByLabelText('Address'), '12 Admiralty Way')
    await userEvent.click(screen.getByRole('button', { name: 'Pay $4,700' }))
    expect(await screen.findByRole('heading', { name: 'Thank you, Ngozi.' })).toBeInTheDocument()
    expect(screen.getByText(/12 Admiralty Way · Lekki/)).toBeInTheDocument()
    expect(screen.getAllByText('Authenticated')).toHaveLength(2)
    expect(screen.getAllByText(/Your courier collects it in Illinois, USA/)).toHaveLength(2)
  })

  it('changes the delivery address, and the sales tax with it', async () => {
    const router = renderAt('/sign-in')
    await signInThroughForm()
    await router.navigate('/checkout')
    await userEvent.click(await screen.findByRole('button', { name: 'Change delivery address' }))
    await userEvent.selectOptions(screen.getByLabelText('State'), 'CA')
    expect(screen.getByRole('button', { name: 'Pay $4,700' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Use my saved address' }))
    expect(screen.getByRole('button', { name: 'Pay $5,117' })).toBeInTheDocument()
  })

  it('opens the receipt for the design order', () => {
    renderAt('/orders/2611-0042/receipt')
    expect(screen.getByRole('heading', { name: 'Receipt' })).toBeInTheDocument()
    expect(screen.getByText('$25,150.00 USD')).toBeInTheDocument()
  })
})

describe('sign-in page', () => {
  it('stands alone: no site header, menu or footer', () => {
    renderAt('/sign-in')
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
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

describe('my vault decisions', () => {
  it('opens "What next for it?" and "An offer" as drawers', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/my-vault')

    await userEvent.click(await screen.findByRole('button', { name: 'Choose' }))
    const keep = screen.getByRole('dialog', { name: 'What next for it?' })
    await userEvent.click(within(keep).getByRole('radio', { name: /Sell it/ }))
    await userEvent.click(within(keep).getByRole('button', { name: 'Sell it' }))
    expect(screen.getByRole('dialog', { name: 'Done.' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to My Vault' }))

    await userEvent.click(screen.getByRole('button', { name: 'Review offer' }))
    const offer = screen.getByRole('dialog', { name: 'An offer' })
    await userEvent.click(within(offer).getByRole('button', { name: 'Accept $3,900' }))
    expect(screen.getByRole('dialog', { name: 'Accepted.' })).toBeInTheDocument()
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
    await userEvent.type(screen.getByLabelText('Passport number'), number)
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
  it('opens the desk, then walks a piece from details to listed', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/sell')

    expect(await screen.findByRole('heading', { level: 1, name: /, Amara.$/ })).toBeInTheDocument()
    expect(screen.getByText(/Needs you · an offer on Lady Dior Medium/)).toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()

    await userEvent.click(screen.getAllByRole('link', { name: 'Send a piece in' }).at(-1)!)
    expect(
      screen.getByRole('heading', { name: 'Which piece are you sending in?' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue to photographs' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue to condition' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue to price' }))
    expect(
      screen.getByRole('heading', { name: 'Higher than 4 of 6 recent sales.' }),
    ).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue to declare and list' }))

    expect(screen.getByRole('heading', { name: 'Check it, then list it.' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'List it' })).toBeDisabled()
    for (const box of screen.getAllByRole('checkbox')) await userEvent.click(box)
    await userEvent.click(screen.getByRole('button', { name: 'List it' }))
    expect(
      screen.getByRole('heading', { name: 'Listed. Now we wait for the right buyer.' }),
    ).toBeInTheDocument()
  })
})

describe('becoming a seller and a bidder', () => {
  it('walks the seller onboarding to the stamp', async () => {
    renderAt('/sign-in')
    await signInThroughForm()
    renderAgainAt('/become-seller')

    await userEvent.click(await screen.findByRole('button', { name: 'Start · about 8 minutes' }))
    expect(screen.getByRole('heading', { name: 'Confirm it’s you' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await userEvent.click(screen.getByRole('button', { name: 'Continue to Stripe ↗' }))
    await userEvent.type(screen.getByLabelText('Digit 1'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Turn on two-step' }))
    expect(screen.getByRole('heading', { name: 'You’re a seller, Amara' })).toBeInTheDocument()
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

  it('shows service status', () => {
    renderAt('/status')
    expect(screen.getByText('6/6')).toBeInTheDocument()
  })

  it('opens the concierge drawer over the current page', async () => {
    const router = renderAt('/shop')
    await userEvent.click(screen.getAllByRole('link', { name: 'Concierge on WhatsApp' })[0]!)
    expect(screen.getByRole('dialog', { name: 'Talk to a person.' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/shop')
  })

  it('searches pieces and item codes', async () => {
    const router = renderAt('/')
    await userEvent.click(screen.getByRole('button', { name: /Search pieces or houses/ }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'Saddle')
    expect(
      within(screen.getByRole('dialog', { name: 'Search' })).getByRole('link', {
        name: /Saddle bag, Oblique/,
      }),
    ).toBeInTheDocument()

    await userEvent.clear(screen.getByRole('searchbox', { name: 'Search' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search' }), 'SW-0018{Enter}')
    expect(router.state.location.pathname).toBe('/piece/twist-epi-pink')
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

  it('shows "Abroad." when shipping to Nigeria and the piece is held elsewhere', async () => {
    renderAt('/piece/datejust-36-jubilee')
    await userEvent.click(screen.getByRole('button', { name: 'Change' }))
    expect(
      screen.getByRole('heading', { name: 'Not available for delivery to Nigeria.' }),
    ).toBeInTheDocument()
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

  it('nothing in the shop page links to the homepage, except the logo', () => {
    renderAt('/shop')
    const homeLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === '/')
    expect(homeLinks.map((link) => link.getAttribute('aria-label'))).toEqual(['Samwab home'])
  })

  it('"+ N more in this drop" reveals the rest of the drop on the Shop page', async () => {
    const router = renderAt('/shop')
    const showcase = screen.getByRole('region', { name: 'Drop 03 pieces' })
    expect(within(showcase).getAllByRole('listitem')).toHaveLength(3)

    await userEvent.click(within(showcase).getByRole('button', { name: '+ 5 more in this drop' }))
    expect(within(showcase).getAllByRole('listitem')).toHaveLength(8)
    expect(router.state.location.pathname).toBe('/shop')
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
