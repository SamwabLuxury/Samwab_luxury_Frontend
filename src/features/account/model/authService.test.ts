import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthError, createApiAuthService } from './authService'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const me = {
  id: 'u1',
  email: 'ada@example.com',
  first_name: 'Ada',
  last_name: 'Obi',
  country: '',
  locale: 'en',
  timezone: 'UTC',
  roles: [],
  signup_intent: 'buyer',
  next_steps: [],
  verification_tier: 0,
  mfa_enabled: false,
}
const signedIn = {
  status: 200,
  data: { user: { email: 'ada@example.com' } },
  meta: { is_authenticated: true },
}
const addresses = {
  next: null,
  previous: null,
  results: [
    {
      id: 'a1',
      label: 'Home',
      recipient_name: 'Ada Obi',
      line1: '12 Marina Road',
      line2: null,
      city: 'Austin',
      region: 'TX',
      postal_code: '78701',
      country: 'US',
      phone: null,
      is_default: true,
    },
  ],
}

/** Answers by "METHOD path"; anything unexpected fails loudly. */
function serve(routes: Record<string, () => Response>) {
  const calls: { method: string; path: string; body: unknown }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input), 'http://localhost').pathname
      const method = init?.method ?? 'GET'
      calls.push({ method, path, body: init?.body ? JSON.parse(String(init.body)) : undefined })
      const answer = routes[`${method} ${path}`]
      if (!answer) throw new Error(`Unexpected ${method} ${path}`)
      return answer()
    }),
  )
  return calls
}

beforeEach(() => {
  document.cookie = 'csrftoken=test-token'
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('API auth service', () => {
  const auth = createApiAuthService()

  it('signs in and builds the session from /me and the default address', async () => {
    serve({
      'POST /_allauth/browser/v1/auth/login': () => json(signedIn),
      'GET /api/v1/me/': () => json(me),
      'GET /api/v1/me/addresses/': () => json(addresses),
    })
    await expect(auth.signIn('ada@example.com', 'a-long-Secret-phrase-1')).resolves.toMatchObject({
      name: 'Ada Obi',
      firstName: 'Ada',
      initials: 'AO',
      email: 'ada@example.com',
      address: { line1: '12 Marina Road', city: 'Austin', postcode: '78701' },
    })
  })

  it('explains a wrong password under the password field', async () => {
    serve({
      'POST /_allauth/browser/v1/auth/login': () =>
        json(
          {
            status: 400,
            errors: [
              {
                message: "That email and password don't match.",
                code: 'email_password_mismatch',
                param: 'password',
              },
            ],
          },
          400,
        ),
    })
    const error = await auth.signIn('ada@example.com', 'nope').catch((caught: unknown) => caught)
    expect(error).toBeInstanceOf(AuthError)
    expect(error).toMatchObject({ code: 'wrong_password', field: 'password' })
  })

  it('recognises an email that already has an account', async () => {
    serve({
      'POST /_allauth/browser/v1/auth/signup': () =>
        json(
          {
            status: 400,
            errors: [{ message: 'Already in use.', code: 'email_taken', param: 'email' }],
          },
          400,
        ),
    })
    await expect(auth.startSignUp('ada@example.com')).rejects.toMatchObject({
      code: 'email_taken',
      field: 'email',
    })
  })

  it('starts with the email alone, then swaps in her password once the email is confirmed', async () => {
    const codePending = () =>
      json(
        {
          status: 401,
          data: { flows: [{ id: 'verify_email', is_pending: true }] },
          meta: { is_authenticated: false },
        },
        401,
      )
    const calls = serve({
      'POST /_allauth/browser/v1/auth/signup': codePending,
      'POST /_allauth/browser/v1/account/password/change': () => json({ status: 200 }),
    })
    const signUp = createApiAuthService()

    // The 401 "code pending" answer is the expected outcome, not a failure.
    await expect(signUp.startSignUp('new@example.com')).resolves.toBeUndefined()
    const temporary = (calls[0]?.body as { password?: string } | undefined)?.password ?? ''
    expect(temporary).toMatch(/^[0-9a-f]{48}-Sw1!$/)

    await signUp.setPassword('quiet-gold-lantern')
    expect(calls[1]).toEqual({
      method: 'POST',
      path: '/_allauth/browser/v1/account/password/change',
      body: { current_password: temporary, new_password: 'quiet-gold-lantern' },
    })
  })

  it('shows the API’s password rules under the password field', async () => {
    serve({
      'POST /_allauth/browser/v1/auth/signup': () => json({ status: 401 }, 401),
      'POST /_allauth/browser/v1/account/password/change': () =>
        json(
          {
            status: 400,
            errors: [
              {
                message: 'This password is too common.',
                code: 'password_too_common',
                param: 'new_password',
              },
            ],
          },
          400,
        ),
    })
    const signUp = createApiAuthService()
    await signUp.startSignUp('new@example.com')

    await expect(signUp.setPassword('password1')).rejects.toMatchObject({
      code: 'invalid',
      field: 'password',
      message: 'This password is too common.',
    })
  })

  it('accepts the published terms and privacy policy it still owes, then asks for drop emails', async () => {
    const calls = serve({
      'GET /api/v1/legal-documents/': () =>
        json({
          next: null,
          previous: null,
          results: [
            {
              kind: 'terms_of_service',
              title: 'Terms',
              version: '2',
              effective_at: '',
              accepted: false,
            },
            {
              kind: 'privacy_policy',
              title: 'Privacy',
              version: '1',
              effective_at: '',
              accepted: true,
            },
            {
              kind: 'returns_policy',
              title: 'Returns',
              version: '1',
              effective_at: '',
              accepted: false,
            },
          ],
        }),
      'POST /api/v1/me/legal-acceptances/': () => json({}, 201),
      'PUT /api/v1/me/consents/marketing/': () => json({ kind: 'marketing', granted: true }),
    })

    await auth.finishSignUp({ houses: ['Hermès'], marketing: true, termsAccepted: true })

    expect(calls.filter((call) => call.method !== 'GET')).toEqual([
      {
        method: 'POST',
        path: '/api/v1/me/legal-acceptances/',
        body: { document_kind: 'terms_of_service', version: '2' },
      },
      { method: 'PUT', path: '/api/v1/me/consents/marketing/', body: undefined },
    ])
  })
})
