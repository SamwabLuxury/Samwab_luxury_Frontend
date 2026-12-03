import { clearQueryCache, isApiError, type ApiError } from '@/shared/api'
import { env } from '@/shared/config'
import {
  authenticateTwoStep,
  changePassword,
  checkPasswordResetCode,
  getAuthSession,
  getMe,
  isSignedIn,
  listAddresses,
  login,
  logout,
  pendingFlow,
  requestPasswordReset,
  resetPassword,
  sendEmailCode,
  signup,
  updateMe,
  verifyEmailCode,
  type AddressDto,
  type MeDto,
} from '../api/authApi'
import { demoUser, type PostalAddress, type SessionUser } from '../data/session.mock'
import { checkPassword } from '../lib/passwordStrength'

export type ShoppingFrom = 'international' | 'nigeria'

export type AuthErrorCode =
  | 'wrong_password'
  | 'no_account'
  | 'email_taken'
  | 'wrong_code'
  | 'two_step'
  | 'invalid'
  | 'unavailable'

/** A sign-in or sign-up problem the form can explain. `field` says where to show it. */
export class AuthError extends Error {
  readonly code: AuthErrorCode
  readonly field: 'email' | 'password' | 'code' | undefined

  constructor(code: AuthErrorCode, message: string, field?: 'email' | 'password' | 'code') {
    super(message)
    this.name = 'AuthError'
    this.code = code
    this.field = field
  }
}

/** "Finish your profile": the name for receipts and passports, and the market for prices. */
export interface Profile {
  name: string
  shoppingFrom: ShoppingFrom
}

/** Seconds before another code may be sent, when the API doesn't say. */
export const DEFAULT_RESEND_SECONDS = 60

/** Everything the account screens need; they don't know where accounts live. */
export interface AuthService {
  /** Whether a login can already exist on this browser (a session cookie), so it's worth checking. */
  restoresSession: boolean
  /** The member already signed in on this browser, if any. */
  restore: () => Promise<SessionUser | null>
  /** Signs in; throws `two_step` when her authenticator code is needed next. */
  signIn: (email: string, password: string) => Promise<SessionUser>
  /** The authenticator code, after a sign-in that asked for it. */
  completeTwoStep: (code: string) => Promise<SessionUser>

  // Sign-up: email → its code (or "Verify later") → a password.
  /** Creates the account with the email (accepting the terms) and emails it a 6-digit code. */
  startSignUp: (email: string) => Promise<void>
  /** Checks the emailed code. */
  confirmEmail: (code: string) => Promise<void>
  /** Sends a fresh code; resolves to the seconds before another may be sent. */
  resendCode: () => Promise<number>
  /** Whether sign-up can carry on before the email is confirmed ("Verify later"). */
  canVerifyLater: boolean
  /** Sets her first password and hands back the signed-in member. */
  createAccount: (password: string) => Promise<SessionUser>

  // After sign-up, from My Vault.
  /** Confirms the signed-in member's email with the code sent to it. */
  verifyEmail: (code: string) => Promise<SessionUser>
  saveProfile: (profile: Profile) => Promise<SessionUser>

  // Forgot password: email → its code → a new password.
  requestPasswordReset: (email: string) => Promise<void>
  checkResetCode: (code: string) => Promise<void>
  resetPassword: (code: string, password: string) => Promise<SessionUser>

  signOut: () => Promise<void>
  /** Apple and Google; off until the API switches them on. */
  socialSignIn: ((provider: 'apple' | 'google') => Promise<SessionUser>) | null
}

/** The API's wording for each state; the placeholder accounts use the same words. */
export const authMessages = {
  wrongPassword: 'That email and password don’t match. Try again, or reset your password.',
  noAccount: (email: string) =>
    `There’s no Samwab account for ${email}. Check the spelling, or create an account with this email.`,
  emailTaken:
    'There’s already a Samwab account with this email. Sign in with your password instead.',
  wrongCode: 'That code doesn’t match. Check the newest email, or send a new code.',
  wrongTwoStepCode: 'That code doesn’t match. Check your authenticator app and try again.',
  weakPassword: 'Choose a password that meets every rule below.',
  twoStep: 'Enter the 6-digit code from your authenticator app.',
} as const

const newMemberRoles: SessionUser['roles'] = {
  selling: { enabled: false, summary: 'List a piece in about ten minutes' },
  bidding: { enabled: false, summary: 'One step: confirm a card for bids' },
}

const noAddress: PostalAddress = { line1: '', city: '', region: '', postcode: '', country: '' }

function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? '')
  return letters.slice(0, 2).join('') || '?'
}

/** First word as the first name, the rest as the last: "Amara Bello" → Amara / Bello. */
export function splitName(name: string): { firstName: string; lastName: string } {
  const [firstName = '', ...rest] = name.trim().split(/\s+/)
  return { firstName, lastName: rest.join(' ') }
}

/** A member's session from their email and, once known, their name. */
export function memberFrom(
  email: string,
  { firstName = '', lastName = '', emailVerified = true } = {},
): SessionUser {
  const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ')
  return {
    ...demoUser,
    name: name || email,
    firstName: firstName.trim(),
    initials: initialsOf(name || email),
    email,
    address: noAddress,
    roles: newMemberRoles,
    emailVerified,
    needsProfile: !name,
  }
}

// --- Placeholder accounts, until the API is used ------------------------------------------

/** An account that asks for an authenticator code after its password, to try that screen. */
export const TWO_STEP_DEMO_EMAIL = 'two.step@example.com'

/**
 * In-memory accounts so every state in the design can be tried: the demo member's email already
 * has an account (any password of 8+ characters); other emails have none until they sign up.
 * The code 000000 is always wrong.
 */
function createMockAuth(): AuthService {
  const members = new Map<string, { member: SessionUser; password?: string }>([
    [demoUser.email, { member: demoUser }],
    [
      TWO_STEP_DEMO_EMAIL,
      { member: memberFrom(TWO_STEP_DEMO_EMAIL, { firstName: 'Ada', lastName: 'Obi' }) },
    ],
  ])
  let pendingEmail: string | null = null
  let twoStepFor: SessionUser | null = null
  let resetEmail: string | null = null
  let current: SessionUser | null = null
  const key = (email: string) => email.trim().toLowerCase()

  const save = (member: SessionUser, password?: string) => {
    const kept = password ?? members.get(key(member.email))?.password
    members.set(key(member.email), kept ? { member, password: kept } : { member })
    current = member
    return member
  }
  const checkCode = (code: string, message: string = authMessages.wrongCode) => {
    if (code === '000000') throw new AuthError('wrong_code', message, 'code')
  }
  const requireStrong = (password: string, email: string) => {
    if (!checkPassword(password, email).acceptable) {
      throw new AuthError('invalid', authMessages.weakPassword, 'password')
    }
  }

  return {
    restoresSession: false,
    // Only asked mid-sign-up (the account exists from step 1); nothing persists across reloads.
    restore: async () => current,
    signIn: async (email, password) => {
      const account = members.get(key(email))
      if (!account) throw new AuthError('no_account', authMessages.noAccount(email.trim()), 'email')
      const matches = account.password ? password === account.password : password.length >= 8
      if (!matches) throw new AuthError('wrong_password', authMessages.wrongPassword, 'password')
      if (key(email) === TWO_STEP_DEMO_EMAIL) {
        twoStepFor = account.member
        throw new AuthError('two_step', authMessages.twoStep)
      }
      current = account.member
      return account.member
    },
    completeTwoStep: async (code) => {
      if (!twoStepFor) throw new AuthError('invalid', 'Please sign in again.')
      checkCode(code, authMessages.wrongTwoStepCode)
      current = twoStepFor
      twoStepFor = null
      return current
    },

    startSignUp: async (email) => {
      if (members.has(key(email))) {
        throw new AuthError('email_taken', authMessages.emailTaken, 'email')
      }
      pendingEmail = key(email)
      // Signed in from this step, with the email not yet confirmed.
      save(memberFrom(pendingEmail, { emailVerified: false }))
    },
    confirmEmail: async (code) => {
      if (!current) throw new AuthError('invalid', 'Please start again.', 'code')
      checkCode(code)
      save({ ...current, emailVerified: true })
    },
    resendCode: async () => DEFAULT_RESEND_SECONDS,
    canVerifyLater: true,
    createAccount: async (password) => {
      if (!current || !pendingEmail) throw new AuthError('invalid', 'Please start again.')
      requireStrong(password, pendingEmail)
      pendingEmail = null
      return save(current, password)
    },

    verifyEmail: async (code) => {
      if (!current) throw new AuthError('invalid', 'Please sign in again.', 'code')
      checkCode(code)
      return save({ ...current, emailVerified: true })
    },
    saveProfile: async ({ name }) => {
      if (!current) throw new AuthError('invalid', 'Please sign in again.')
      const named = memberFrom(current.email, {
        ...splitName(name),
        emailVerified: current.emailVerified,
      })
      return save({ ...named, address: current.address, roles: current.roles })
    },

    requestPasswordReset: async (email) => {
      resetEmail = key(email)
    },
    checkResetCode: async (code) => {
      // A code only exists for an email with an account, so any code fails for the others.
      if (!resetEmail || !members.has(resetEmail)) {
        throw new AuthError('wrong_code', authMessages.wrongCode, 'code')
      }
      checkCode(code)
    },
    resetPassword: async (code, password) => {
      const account = resetEmail ? members.get(resetEmail) : undefined
      if (!account) throw new AuthError('wrong_code', authMessages.wrongCode, 'code')
      checkCode(code)
      requireStrong(password, account.member.email)
      resetEmail = null
      return save(account.member, password)
    },

    signOut: async () => {
      current = null
    },
    socialSignIn: async (provider) =>
      save(
        memberFrom(`amara.bello@${provider === 'google' ? 'gmail.com' : 'icloud.com'}`, {
          firstName: 'Amara',
          lastName: 'Bello',
        }),
      ),
  }
}

// --- The Samwab API -------------------------------------------------------------------------

function addressFrom(address: AddressDto | undefined): PostalAddress {
  if (!address) return noAddress
  return {
    line1: address.line1,
    ...(address.line2 ? { line2: address.line2 } : {}),
    city: address.city,
    region: address.region,
    postcode: address.postal_code,
    country: address.country,
  }
}

export function toSessionUser(me: MeDto, addresses: readonly AddressDto[] = []): SessionUser {
  const member = memberFrom(me.email, {
    firstName: me.first_name,
    lastName: me.last_name,
    emailVerified: me.email_verified,
  })
  const selling = me.roles.includes('owner') || me.roles.includes('dealer')
  return {
    ...member,
    address: addressFrom(addresses.find((address) => address.is_default) ?? addresses[0]),
    roles: {
      ...member.roles,
      selling: selling
        ? { enabled: true, summary: 'Your listings and offers' }
        : member.roles.selling,
    },
  }
}

async function loadMember(): Promise<SessionUser> {
  const [me, addresses] = await Promise.all([
    getMe(),
    listAddresses().then(
      (page) => page.results,
      () => [],
    ),
  ])
  return toSessionUser(me, addresses)
}

/** Where each API code is shown; its message is the API's own words, shown as they are. */
const errorCodes: Record<string, { code: AuthErrorCode; field?: AuthError['field'] }> = {
  no_account: { code: 'no_account', field: 'email' },
  email_password_mismatch: { code: 'wrong_password', field: 'password' },
  email_taken: { code: 'email_taken', field: 'email' },
  incorrect_code: { code: 'wrong_code', field: 'code' },
  code_expired: { code: 'wrong_code', field: 'code' },
  password_too_short: { code: 'invalid', field: 'password' },
  password_needs_letter_and_number: { code: 'invalid', field: 'password' },
  password_too_similar: { code: 'invalid', field: 'password' },
  password_too_common: { code: 'invalid', field: 'password' },
}

/** Turns an API refusal into an error the form knows where to show. */
function explain(error: unknown): never {
  if (!isApiError(error)) throw error
  const known = errorCodes[error.code]
  if (known) throw new AuthError(known.code, error.message, known.field)
  throw new AuthError('invalid', fieldMessage(error) ?? error.message, fieldOf(error))
}

function fieldOf(error: ApiError): AuthError['field'] {
  if (error.fieldErrors.code) return 'code'
  if (error.fieldErrors.password || error.fieldErrors.new_password) return 'password'
  if (error.fieldErrors.email) return 'email'
  return undefined
}

function fieldMessage(error: ApiError): string | undefined {
  const field = fieldOf(error)
  if (field === 'password') return error.fieldErrors.password ?? error.fieldErrors.new_password
  return field ? error.fieldErrors[field] : undefined
}

function createApiAuth(): AuthService {
  return {
    restoresSession: true,
    restore: async () => {
      const session = await getAuthSession().catch(() => null)
      return session && isSignedIn(session) ? loadMember() : null
    },
    signIn: async (email, password) => {
      const answer = await login(email, password).catch(explain)
      if (isSignedIn(answer)) return loadMember()
      if (pendingFlow(answer) === 'mfa_authenticate') {
        throw new AuthError('two_step', authMessages.twoStep)
      }
      throw new AuthError('unavailable', 'Please try signing in again.')
    },
    completeTwoStep: async (code) => {
      const answer = await authenticateTwoStep(code).catch(explain)
      if (!isSignedIn(answer)) {
        throw new AuthError('wrong_code', authMessages.wrongTwoStepCode, 'code')
      }
      return loadMember()
    },

    startSignUp: async (email) => {
      await signup(email).catch(explain)
    },
    confirmEmail: async (code) => {
      await verifyEmailCode(code).catch(explain)
    },
    resendCode: async () => {
      const sent = await sendEmailCode().catch(explain)
      return sent.resend_after_seconds
    },
    canVerifyLater: true,
    createAccount: async (password) => {
      await changePassword(password).catch(explain)
      return loadMember()
    },

    verifyEmail: async (code) => {
      await verifyEmailCode(code).catch(explain)
      return loadMember()
    },
    // The market has no field yet (prices are in US dollars only), so only the name is saved.
    saveProfile: async ({ name }) => {
      const { firstName, lastName } = splitName(name)
      await updateMe({ first_name: firstName, last_name: lastName }).catch(explain)
      return loadMember()
    },

    requestPasswordReset: async (email) => {
      await requestPasswordReset(email).catch(explain)
    },
    checkResetCode: async (code) => {
      await checkPasswordResetCode(code).catch(explain)
    },
    resetPassword: async (code, password) => {
      const answer = await resetPassword(code, password).catch(explain)
      if (!isSignedIn(answer))
        throw new AuthError('invalid', 'Please sign in with your new password.')
      return loadMember()
    },

    signOut: async () => {
      await logout().catch(() => undefined)
      clearQueryCache()
    },
    socialSignIn: null,
  }
}

/** Placeholder accounts by default; real ones when the app runs against the API. */
export const authService: AuthService =
  env.dataSource === 'api' ? createApiAuth() : createMockAuth()

/** A fresh set of placeholder accounts, for tests. */
export const createMockAuthService = createMockAuth

/** The API-backed service, for tests. */
export const createApiAuthService = createApiAuth
