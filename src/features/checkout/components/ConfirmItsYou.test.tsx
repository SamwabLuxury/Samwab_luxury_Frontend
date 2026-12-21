import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/shared/api'
import { ConfirmItsYou, proofWays } from './ConfirmItsYou'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => vi.stubGlobal('fetch', fetchMock))
afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

const sent = () => {
  const [url, init] = fetchMock.mock.calls.at(-1) ?? []
  return { url: String(url), body: JSON.parse(String(init?.body)) as unknown }
}

describe('proofWays (E60’s 403)', () => {
  it('reads how she can prove it from the error’s fields', () => {
    const error = new ApiError({
      status: 403,
      code: 'reauthentication_required',
      detail: 'For your safety, confirm it’s you before we send an order to a new address.',
      errors: [
        { field: 'password', code: 'available', message: 'Your password' },
        { field: 'mfa', code: 'available', message: 'The code from your authenticator app' },
      ],
    })
    expect(proofWays(error)).toEqual(['password', 'mfa'])
  })

  it('falls back to her password', () => {
    expect(
      proofWays(new ApiError({ status: 403, code: 'reauthentication_required', detail: 'x' })),
    ).toEqual(['password'])
  })
})

describe('ConfirmItsYou', () => {
  it('sends her password to allauth, then carries on', async () => {
    fetchMock.mockImplementation(async () => json({ status: 200, data: {}, meta: {} }))
    const onConfirmed = vi.fn()
    render(<ConfirmItsYou ways={['password']} onConfirmed={onConfirmed} onCancel={vi.fn()} />)

    expect(screen.getByRole('heading', { name: 'Confirm it’s you' })).toBeInTheDocument()
    expect(
      screen.getByText(/We haven’t delivered to this address for you before\./),
    ).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Your password'), 'correct-horse')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm and continue' }))

    expect(onConfirmed).toHaveBeenCalledOnce()
    expect(sent()).toEqual({
      url: expect.stringContaining('/_allauth/browser/v1/auth/reauthenticate') as string,
      body: { password: 'correct-horse' },
    })
  })

  it('says when the password is wrong and doesn’t carry on', async () => {
    fetchMock.mockResolvedValueOnce(
      json(
        {
          status: 400,
          errors: [
            { message: 'Incorrect password.', code: 'incorrect_password', param: 'password' },
          ],
        },
        400,
      ),
    )
    const onConfirmed = vi.fn()
    render(<ConfirmItsYou ways={['password']} onConfirmed={onConfirmed} onCancel={vi.fn()} />)
    await userEvent.type(screen.getByLabelText('Your password'), 'nope')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm and continue' }))

    expect(await screen.findByText('That password isn’t right. Try again.')).toBeInTheDocument()
    expect(onConfirmed).not.toHaveBeenCalled()
  })

  it('takes her authenticator code instead, when she has two-step', async () => {
    fetchMock.mockImplementation(async () => json({ status: 200, data: {}, meta: {} }))
    const onConfirmed = vi.fn()
    render(
      <ConfirmItsYou ways={['password', 'mfa']} onConfirmed={onConfirmed} onCancel={vi.fn()} />,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Use my authenticator code instead' }))
    await userEvent.type(screen.getByLabelText('Code from your app'), '123456')
    await userEvent.click(screen.getByRole('button', { name: 'Confirm and continue' }))

    expect(onConfirmed).toHaveBeenCalledOnce()
    expect(sent()).toEqual({
      url: expect.stringContaining('/_allauth/browser/v1/mfa/reauthenticate') as string,
      body: { code: '123456' },
    })
  })

  it('lets her cancel', async () => {
    const onCancel = vi.fn()
    render(<ConfirmItsYou ways={['password']} onConfirmed={vi.fn()} onCancel={onCancel} />)
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onCancel).toHaveBeenCalledOnce()
  })
})
