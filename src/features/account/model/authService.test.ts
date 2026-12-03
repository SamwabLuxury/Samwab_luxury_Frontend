import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthError, createApiAuthService } from './authService'

/** Answers shaped like the examples in "Samwab API: sign-in and the homepage" (build E26). */
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** allauth's error shape. */
const allauthError = (status: number, code: string, message: string, param?: string) =>
  json({ status, errors: [{ code, message, ...(param ? { param } : {}) }] }, status)

/** problem+json, as /api/v1/ answers. */
const problem = (status: number, code: string, detail: string) =>
  json({ type: 'about:blank', status, code, detail }, status)

const me = {
  id: '01a232bb-436e-75cf-8014-7e66b63f8d81',
  email: 'amara.bello@example.com',
  first_name: '',
  last_name: '',
  country: '',
  locale: 'en',
  timezone: 'UTC',
  roles: [],
  signup_intent: 'buyer',
  next_steps: [],
  verification_tier: 0,
  mfa_enabled: false,
  email_verified: true,
}
const signedIn = {
  status: 200,
  data: { user: { email: 'amara.bello@example.com', has_usable_password: true } },
  meta: { is_authenticated: true },
}
const noAddresses = () => json({ next: null, previous: null, results: [] })

/** Answers by "METHOD path"; anything unexpected fails loudly. */
function serve(routes: Record<string, () => Response>) {
  const calls: { method: string; path: string; body: unknown; headers: Headers }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input), 'http://localhost').pathname
      const method = init?.method ?? 'GET'
      calls.push({
        method,
        path,
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
        headers: new Headers(init?.headers),
      })
      const answer = routes[`${method} ${path}`]
      if (!answer) throw new Error(`Unexpected ${method} ${path}`)
      return answer()
    }),
  )
  return calls
}

const AUTH = '/_allauth/browser/v1/auth'

beforeEach(() => {
  document.cookie = 'csrftoken=test-token'
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sign up (E26)', () => {
  it('creates the account with the email and the terms, signed in from step 1', async () => {
    const calls = serve({
      [`POST ${AUTH}/signup`]: () =>
        json({
          status: 200,
          data: { user: { has_usable_password: false } },
          meta: { is_authenticated: true },
        }),
    })
    await createApiAuthService().startSignUp('amara.bello@example.com')

    expect(calls[0]?.body).toEqual({ email: 'amara.bello@example.com', terms_accepted: true })
    expect(calls[0]?.headers.get('X-CSRFToken')).toBe('test-token')
  })

  it('says when the email already has an account', async () => {
    serve({
      [`POST ${AUTH}/signup`]: () =>
        allauthError(
          400,
          'email_taken',
          'There’s already a Samwab account with this email. Sign in with your password instead.',
          'email',
        ),
    })
    await expect(
      createApiAuthService().startSignUp('amara.bello@example.com'),
    ).rejects.toMatchObject({
      code: 'email_taken',
      field: 'email',
    })
  })

  it('confirms the email with the code, and shows the API’s words when it’s wrong or expired', async () => {
    const auth = createApiAuthService()
    const calls = serve({
      'POST /api/v1/me/email/verify/': () => json({ ...me, email_verified: true }),
    })
    await auth.confirmEmail('481927')
    expect(calls[0]?.body).toEqual({ code: '481927' })

    serve({
      'POST /api/v1/me/email/verify/': () =>
        problem(
          422,
          'incorrect_code',
          'That code doesn’t match. Check the newest email, or send a new code.',
        ),
    })
    await expect(auth.confirmEmail('000000')).rejects.toMatchObject({
      code: 'wrong_code',
      field: 'code',
      message: 'That code doesn’t match. Check the newest email, or send a new code.',
    })

    serve({
      'POST /api/v1/me/email/verify/': () =>
        problem(422, 'code_expired', 'That code has expired or was already used. Send a new code.'),
    })
    await expect(auth.confirmEmail('481927')).rejects.toMatchObject({
      code: 'wrong_code',
      message: 'That code has expired or was already used. Send a new code.',
    })
  })

  it('starts the resend countdown from the API’s resend_after_seconds', async () => {
    serve({
      'POST /api/v1/me/email/send-code/': () =>
        json({ sent_to: 'amara.bello@example.com', resend_after_seconds: 45 }, 202),
    })
    await expect(createApiAuthService().resendCode()).resolves.toBe(45)

    serve({
      'POST /api/v1/me/email/send-code/': () =>
        problem(429, 'code_too_soon', 'Wait 59 seconds, then send a new code.'),
    })
    await expect(createApiAuthService().resendCode()).rejects.toMatchObject({
      message: 'Wait 59 seconds, then send a new code.',
    })
  })

  it('sets the first password with no current one, then reads her account', async () => {
    const calls = serve({
      'POST /_allauth/browser/v1/account/password/change': () => json(signedIn),
      'GET /api/v1/me/': () => json({ ...me, email_verified: false }),
      'GET /api/v1/me/addresses/': noAddresses,
    })
    const member = await createApiAuthService().createAccount('Lagos2026amara')

    expect(calls[0]?.body).toEqual({ new_password: 'Lagos2026amara' })
    // "Verify later" and no name yet: My Vault asks for both.
    expect(member).toMatchObject({ emailVerified: false, needsProfile: true })
  })

  it('shows the password rules the API refuses under the password field', async () => {
    serve({
      'POST /_allauth/browser/v1/account/password/change': () =>
        allauthError(
          400,
          'password_too_similar',
          'Choose a password that isn’t like your email.',
          'new_password',
        ),
    })
    await expect(createApiAuthService().createAccount('amarabello1')).rejects.toMatchObject({
      code: 'invalid',
      field: 'password',
      message: 'Choose a password that isn’t like your email.',
    })
  })
})

describe('sign in', () => {
  it('signs in and builds the session from /me', async () => {
    serve({
      [`POST ${AUTH}/login`]: () => json(signedIn),
      'GET /api/v1/me/': () => json({ ...me, first_name: 'Amara', last_name: 'Bello' }),
      'GET /api/v1/me/addresses/': noAddresses,
    })
    await expect(
      createApiAuthService().signIn('amara.bello@example.com', 'Lagos2026amara'),
    ).resolves.toMatchObject({ name: 'Amara Bello', initials: 'AB', emailVerified: true })
  })

  it.each([
    [
      'no_account',
      'email',
      'no_account',
      'There’s no Samwab account for amara.bell@example.com. Check the spelling, or create an account with this email.',
    ],
    [
      'email_password_mismatch',
      'password',
      'wrong_password',
      'That email and password don’t match. Try again, or reset your password.',
    ],
    [
      'too_many_login_attempts',
      undefined,
      'invalid',
      'Too many tries. Wait a few minutes, then try again.',
    ],
  ])('turns %s into its screen state', async (apiCode, param, screenCode, message) => {
    serve({ [`POST ${AUTH}/login`]: () => allauthError(400, apiCode, message, param) })
    const error = await createApiAuthService()
      .signIn('amara.bell@example.com', 'whatever-1')
      .catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(AuthError)
    expect(error).toMatchObject({ code: screenCode, field: param, message })
  })

  it('asks for the authenticator code when two-step is on, then finishes signing in', async () => {
    const auth = createApiAuthService()
    serve({
      [`POST ${AUTH}/login`]: () =>
        json(
          {
            status: 401,
            data: { flows: [{ id: 'mfa_authenticate', is_pending: true }] },
            meta: { is_authenticated: false },
          },
          401,
        ),
    })
    await expect(auth.signIn('amara.bello@example.com', 'Lagos2026amara')).rejects.toMatchObject({
      code: 'two_step',
    })

    const calls = serve({
      [`POST ${AUTH}/2fa/authenticate`]: () => json(signedIn),
      'GET /api/v1/me/': () => json(me),
      'GET /api/v1/me/addresses/': noAddresses,
    })
    await expect(auth.completeTwoStep('123456')).resolves.toMatchObject({
      email: 'amara.bello@example.com',
    })
    expect(calls[0]?.body).toEqual({ code: '123456' })
  })
})

describe('forgot password', () => {
  it('requests a code (the 401 answer is expected), checks it, and is signed in by the reset', async () => {
    const auth = createApiAuthService()
    const calls = serve({
      [`POST ${AUTH}/password/request`]: () =>
        json(
          { status: 401, data: { flows: [{ id: 'password_reset_by_code', is_pending: true }] } },
          401,
        ),
      [`GET ${AUTH}/password/reset`]: () => json({ status: 200 }),
      [`POST ${AUTH}/password/reset`]: () => json(signedIn),
      'GET /api/v1/me/': () => json(me),
      'GET /api/v1/me/addresses/': noAddresses,
    })

    await auth.requestPasswordReset('amara.bello@example.com')
    await auth.checkResetCode('308144')
    const member = await auth.resetPassword('308144', 'Abuja2027amara')

    expect(member.email).toBe('amara.bello@example.com')
    expect(calls[1]?.headers.get('X-Password-Reset-Key')).toBe('308144')
    expect(calls[2]?.body).toEqual({ key: '308144', password: 'Abuja2027amara' })
    // No second sign-in: the reset itself signs her in.
    expect(calls.some((call) => call.path.endsWith('/auth/login'))).toBe(false)
  })

  it.each([
    [400, 'incorrect_code', 'That code doesn’t match. Check the newest email, or send a new code.'],
    [409, 'code_expired', 'That code has expired. Send a new one; the old code stops working.'],
  ])('shows a %i %s reset code as the API words it', async (status, code, message) => {
    serve({ [`GET ${AUTH}/password/reset`]: () => allauthError(status, code, message, 'key') })
    await expect(createApiAuthService().checkResetCode('000000')).rejects.toMatchObject({
      code: 'wrong_code',
      field: 'code',
      message,
    })
  })
})

describe('finish your profile', () => {
  it('saves the name split at the first space, and no market field', async () => {
    const calls = serve({
      'PATCH /api/v1/me/': () => json({ ...me, first_name: 'Amara', last_name: 'Bello' }),
      'GET /api/v1/me/': () => json({ ...me, first_name: 'Amara', last_name: 'Bello' }),
      'GET /api/v1/me/addresses/': noAddresses,
    })
    await createApiAuthService().saveProfile({ name: 'Amara Bello', shoppingFrom: 'nigeria' })
    expect(calls[0]?.body).toEqual({ first_name: 'Amara', last_name: 'Bello' })
  })
})
