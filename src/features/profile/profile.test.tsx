import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderAt } from '@/test/renderApp'
import { resetProfileService } from './model/profileService'

beforeEach(() => resetProfileService())

/** Opens `path` signed out, signs in with the placeholder member, and lands back on `path`. */
async function signedInAt(path: string) {
  const router = renderAt(path)
  const signIn = await screen.findByRole('dialog', { name: 'Sign in' })
  await userEvent.type(within(signIn).getByLabelText('Email'), 'amara.bello@example.com')
  await userEvent.type(within(signIn).getByLabelText('Password'), 'placeholder-pass')
  await userEvent.click(within(signIn).getByRole('button', { name: 'Continue' }))
  await waitFor(() =>
    expect(screen.queryByRole('dialog', { name: 'Sign in' })).not.toBeInTheDocument(),
  )
  return router
}

async function typeCode(group: HTMLElement, code: string) {
  const digits = within(group).getAllByRole('textbox')
  for (const [index, digit] of [...code].entries()) {
    await userEvent.type(digits[index] as HTMLElement, digit)
  }
}

describe('Profile (Figma 06 · Profile)', () => {
  it('shows who she is, United States only, and that two-step is off', async () => {
    await signedInAt('/my-vault/profile')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Amara Bello' }),
    ).toBeInTheDocument()
    expect(screen.getAllByText('United States · USD').length).toBeGreaterThan(0)
    // Backend E37: date_joined, in the Figma's eyebrow above her name.
    expect(await screen.findByText('Member since November 2026')).toBeInTheDocument()
    expect(screen.queryByText(/Nigeria|NGN|International/)).not.toBeInTheDocument()

    const about = screen.getByRole('region', { name: 'About you' })
    expect(await within(about).findByText('+1 917 555 0142')).toBeInTheDocument()
    const houses = screen.getByRole('region', { name: 'Houses you follow' })
    expect(await within(houses).findByText('Hermès')).toBeInTheDocument()

    const security = screen.getByRole('region', { name: 'Sign-in and security' })
    expect(await within(security).findByText('Two-step sign-in is off')).toBeInTheDocument()
    expect(within(security).getByRole('link', { name: 'Turn on' })).toHaveAttribute(
      'href',
      '/my-vault/profile/security?step=two-step',
    )
  })

  it('is for members: a signed-out visitor is asked to sign in first', () => {
    renderAt('/my-vault/profile')
    expect(screen.getByRole('dialog', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('opens from /settings, which now goes to sign-in and security', async () => {
    const router = await signedInAt('/my-vault/profile')
    await act(() => router.navigate('/settings'))
    await waitFor(() => expect(router.state.location.pathname).toBe('/my-vault/profile/security'))
  })
})

describe('Edit profile (Figma 06 · Edit profile)', () => {
  it('counts unsaved changes and saves WhatsApp and houses', async () => {
    const router = await signedInAt('/my-vault/profile/edit')
    const whatsapp = await screen.findByLabelText('WhatsApp (optional)')
    await userEvent.clear(whatsapp)
    await userEvent.type(whatsapp, '+1 917 555 0199')
    await userEvent.click(screen.getByRole('button', { name: /Cartier/ }))
    expect(screen.getByText('2 unsaved changes')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/my-vault/profile'))
    const about = screen.getByRole('region', { name: 'About you' })
    expect(await within(about).findByText('+1 917 555 0199')).toBeInTheDocument()
    expect(
      await within(screen.getByRole('region', { name: 'Houses you follow' })).findByText('Cartier'),
    ).toBeInTheDocument()
  })

  it('refuses a WhatsApp number without its country code', async () => {
    await signedInAt('/my-vault/profile/edit')
    const whatsapp = await screen.findByLabelText('WhatsApp (optional)')
    await userEvent.clear(whatsapp)
    await userEvent.type(whatsapp, '917 555 0199')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText(/with the country code/)).toBeInTheDocument()
  })

  it('moves her email only after the 6-digit code from the new address', async () => {
    await signedInAt('/my-vault/profile/edit')
    const email = await screen.findByLabelText('Email')
    await userEvent.clear(email)
    await userEvent.type(email, 'amara@newmail.com')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    const code = await screen.findByRole('group', { name: /code/i })
    await typeCode(code, '000000')
    await userEvent.click(screen.getByRole('button', { name: /Confirm/ }))
    expect(await screen.findByText(/isn’t right/)).toBeInTheDocument()

    for (const digit of within(code).getAllByRole('textbox')) await userEvent.clear(digit)
    await typeCode(code, '123456')
    await userEvent.click(screen.getByRole('button', { name: /Confirm/ }))
    const about = await screen.findByRole('region', { name: 'About you' })
    expect(await within(about).findByText('amara@newmail.com')).toBeInTheDocument()
  })
})

describe('Sign-in and security (Figma 07)', () => {
  it('turns on two-step: app, code, password again, recovery codes, done', async () => {
    await signedInAt('/my-vault/profile/security')
    expect(
      await screen.findByRole('heading', { name: 'Two of three locks are on.' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Turn on two-step' }))
    await userEvent.click(
      within(screen.getByRole('dialog', { name: 'Turn on two-step' })).getByRole('button', {
        name: 'Continue',
      }),
    )
    const scan = await screen.findByRole('dialog', { name: 'Scan and confirm' })
    expect(await within(scan).findByText(/JBSW/)).toBeInTheDocument()
    await typeCode(within(scan).getByRole('group', { name: 'Code from the app' }), '123456')
    await userEvent.click(within(scan).getByRole('button', { name: 'Confirm' }))

    // The API asks for her password again before two-step changes.
    await userEvent.type(await within(scan).findByLabelText('Your password'), 'placeholder-pass')
    await userEvent.click(within(scan).getByRole('button', { name: 'Continue' }))

    const codes = await screen.findByRole('dialog', { name: 'Save your recovery codes' })
    const finish = within(codes).getByRole('button', { name: 'Finish' })
    expect(finish).toBeDisabled()
    await userEvent.click(within(codes).getByRole('checkbox', { name: 'I’ve saved these codes' }))
    await userEvent.click(finish)

    expect(await screen.findByRole('dialog', { name: 'Two-step is on.' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to security' }))
    expect(await screen.findByRole('heading', { name: 'All locks are on.' })).toBeInTheDocument()
    const activity = screen.getByRole('region', { name: 'Recent activity' })
    expect(await within(activity).findByText('Two-step turned on')).toBeInTheDocument()
  })

  it('signs out the other devices after asking', async () => {
    await signedInAt('/my-vault/profile/security')
    const devices = await screen.findByRole('region', { name: 'Where you’re signed in' })
    expect(await within(devices).findByText('Safari on iPhone')).toBeInTheDocument()

    await userEvent.click(
      within(devices).getByRole('button', { name: 'Sign out of other devices' }),
    )
    const ask = screen.getByRole('dialog', { name: 'Sign out of 1 other device?' })
    await userEvent.click(within(ask).getByRole('button', { name: 'Sign them out' }))
    await waitFor(() =>
      expect(within(devices).queryByText('Safari on iPhone')).not.toBeInTheDocument(),
    )
    expect(within(devices).getByText('Chrome on Mac')).toBeInTheDocument()
  })

  it('changes her password and says so in recent activity', async () => {
    await signedInAt('/my-vault/profile/security?step=password')
    const sheet = await screen.findByRole('dialog', { name: 'Change password' })
    await userEvent.type(within(sheet).getByLabelText('Current password'), 'short')
    await userEvent.type(within(sheet).getByLabelText('New password'), 'a-much-longer-secret-9')
    await userEvent.type(within(sheet).getByLabelText('Type it again'), 'a-much-longer-secret-9')
    await userEvent.click(within(sheet).getByRole('button', { name: 'Change password' }))
    expect(
      await within(sheet).findByText('That password isn’t right. Please try again.'),
    ).toBeInTheDocument()

    await userEvent.clear(within(sheet).getByLabelText('Current password'))
    await userEvent.type(within(sheet).getByLabelText('Current password'), 'placeholder-pass')
    await userEvent.click(within(sheet).getByRole('button', { name: 'Change password' }))
    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Change password' })).not.toBeInTheDocument(),
    )
    const activity = screen.getByRole('region', { name: 'Recent activity' })
    expect((await within(activity).findAllByText('Password changed')).length).toBeGreaterThan(1)
  })
})

describe('Was this you? (E61, F29)', () => {
  it('asks about the new device; “Yes, it was me” puts the question away', async () => {
    await signedInAt('/my-vault/profile/security')
    const ask = await screen.findByRole('region', { name: 'Was this you?' })
    expect(
      within(ask).getByText(/signed in from a new device: Safari on iPhone, 2 days ago\./),
    ).toBeInTheDocument()

    await userEvent.click(within(ask).getByRole('button', { name: 'Yes, it was me' }))
    await waitFor(() =>
      expect(screen.queryByRole('region', { name: 'Was this you?' })).not.toBeInTheDocument(),
    )
  })

  it('“No” signs out every other device, then sends her to change her password', async () => {
    await signedInAt('/my-vault/profile/security')
    const ask = await screen.findByRole('region', { name: 'Was this you?' })
    expect(await screen.findByRole('button', { name: /^Sign out .*iPhone/ })).toBeInTheDocument()
    await userEvent.click(within(ask).getByRole('button', { name: 'No, sign out other devices' }))

    const done = await screen.findByRole('region', { name: 'Every other device is signed out.' })
    // Only this computer is left in "Where you’re signed in".
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^Sign out .*iPhone/ })).not.toBeInTheDocument(),
    )
    await userEvent.click(within(done).getByRole('button', { name: 'Change password' }))
    expect(await screen.findByRole('dialog', { name: 'Change password' })).toBeInTheDocument()
  })
})
