import { afterEach, describe, expect, it, vi } from 'vitest'
import { activateTotp, getTotpSetup, listSessions, ReauthenticationRequired } from './profileApi'

const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

afterEach(() => vi.unstubAllGlobals())

describe('profile API (allauth browser API, backend E35)', () => {
  it('reads the new authenticator key from allauth’s 404 while two-step is off', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        answer(404, { status: 404, meta: { secret: 'ABC', totp_url: 'otpauth://totp/x' } }),
      ),
    )
    await expect(getTotpSetup()).resolves.toEqual({ secret: 'ABC', url: 'otpauth://totp/x' })
  })

  it('asks for her password again when allauth answers 401 with a reauthenticate flow', async () => {
    document.cookie = 'csrftoken=test-token'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        answer(401, { status: 401, data: { flows: [{ id: 'reauthenticate' }] }, meta: {} }),
      ),
    )
    await expect(activateTotp('123456')).rejects.toBeInstanceOf(ReauthenticationRequired)
  })

  it('unwraps the signed-in devices from allauth’s envelope', async () => {
    const fetchMock = vi.fn(async () =>
      answer(200, {
        status: 200,
        data: [{ id: 7, user_agent: 'UA', created_at: 1_765_000_000, is_current: true }],
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    await expect(listSessions()).resolves.toEqual([
      { id: 7, user_agent: 'UA', created_at: 1_765_000_000, is_current: true },
    ])
    expect(fetchMock).toHaveBeenCalledWith('/_allauth/browser/v1/auth/sessions', expect.anything())
  })
})
