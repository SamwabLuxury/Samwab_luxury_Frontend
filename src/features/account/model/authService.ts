import { clearQueryCache, isApiError } from '@/shared/api'
import { env } from '@/shared/config'
import {
  acceptLegalDocument,
  changePassword,
  getAuthSession,
  getMe,
  grantConsent,
  isSignedIn,
  listAddresses,
  listLegalDocuments,
  login,
  logout,
  pendingFlow,
  resendEmailCode,
  signup,
  updateMe,
  verifyEmail,
  type AddressDto,
  type MeDto,
} from '../api/authApi'
import { demoUser, type PostalAddress, type SessionUser } from '../data/session.mock'

export type ShoppingFrom = 'international' | 'nigeria'

export type AuthErrorCode =
  'wrong_password' | 'no_account' | 'email_taken' | 'wrong_code' | 'invalid' | 'unavailable'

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

export interface Profile {
  firstName: string
  lastName: string
  shoppingFrom: ShoppingFrom
}

export interface JoinChoices {
  /** Houses to hear about when they appear in a drop. */
  houses: readonly string[]
  /** "Email me when a new drop goes live". */
  marketing: boolean
  termsAccepted: boolean
}

/** Everything sign-up and sign-in need; the screens don't know where accounts live. */
export interface AuthService {
  /** Whether a login can already exist on this browser (a session cookie), so it's worth checking. */
  restoresSession: boolean
  /** The member already signed in on this browser, if any. */
  restore: () => Promise<SessionUser | null>
  signIn: (email: string, password: string) => Promise<SessionUser>
  /** Starts an account for this email and sends it a 6-digit code. */
  startSignUp: (email: string) => Promise<void>
  /** Checks the emailed code and signs the new member in. */
  confirmEmail: (code: string) => Promise<SessionUser>
  resendCode: () => Promise<void>
  /** The password she chose, once the email is confirmed. */
  setPassword: (password: string) => Promise<void>
  saveProfile: (profile: Profile) => Promise<SessionUser>
  finishSignUp: (choices: JoinChoices) => Promise<void>
  signOut: () => Promise<void>
  /** Apple and Google; off until the API switches them on. */
  socialSignIn: ((provider: 'apple' | 'google') => Promise<SessionUser>) | null
}

export const MIN_PASSWORD_LENGTH = 8

const WRONG_PASSWORD = 'That email and password don’t match. Please try again.'
const EMAIL_TAKEN = 'There’s already a Samwab account with this email.'
const SHORT_PASSWORD = `Use at least ${MIN_PASSWORD_LENGTH} characters.`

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

/** A member's session from their name and email. */
export function memberFrom(email: string, firstName = '', lastName = ''): SessionUser {
  const first = firstName.trim() || (email.split('@')[0] ?? email)
  const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || email
  return {
    ...demoUser,
    name,
    firstName: first,
    initials: initialsOf(firstName || lastName ? name : first),
    email,
    address: noAddress,
    roles: newMemberRoles,
  }
}

// --- Placeholder accounts, until the API is used ------------------------------------------

/**
 * In-memory accounts so every state in the design can be tried: the demo member's email already
 * has an account; any other email has none until it signs up. Passwords need 8 characters; the
 * code 000000 is always wrong.
 */
function createMockAuth(): AuthService {
  const members = new Map<string, SessionUser>([[demoUser.email, demoUser]])
  let pending: { email: string; triesLeft: number } | null = null
  let current: SessionUser | null = null
  const known = (email: string) => members.get(email.trim().toLowerCase())

  return {
    restoresSession: false,
    restore: async () => null,
    signIn: async (email, password) => {
      const member = known(email)
      if (!member) throw new AuthError('no_account', 'We couldn’t find that account.', 'email')
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new AuthError('wrong_password', WRONG_PASSWORD, 'password')
      }
      current = member
      return member
    },
    startSignUp: async (email) => {
      if (known(email)) throw new AuthError('email_taken', EMAIL_TAKEN, 'email')
      pending = { email: email.trim().toLowerCase(), triesLeft: 3 }
    },
    confirmEmail: async (code) => {
      if (!pending) throw new AuthError('invalid', 'Please start again.', 'code')
      if (code === '000000') {
        pending.triesLeft -= 1
        throw new AuthError(
          'wrong_code',
          `That code doesn’t match. Use the newest email from us · ${pending.triesLeft} ${pending.triesLeft === 1 ? 'try' : 'tries'} left.`,
          'code',
        )
      }
      current = memberFrom(pending.email)
      members.set(pending.email, current)
      pending = null
      return current
    },
    resendCode: async () => {
      if (pending) pending.triesLeft = 3
    },
    setPassword: async (password) => {
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new AuthError('invalid', SHORT_PASSWORD, 'password')
      }
    },
    saveProfile: async ({ firstName, lastName }) => {
      if (!current) throw new AuthError('invalid', 'Please sign in again.')
      current = memberFrom(current.email, firstName, lastName)
      members.set(current.email, current)
      return current
    },
    finishSignUp: async () => undefined,
    signOut: async () => {
      current = null
    },
    socialSignIn: async (provider) => {
      current = memberFrom(
        `amara.bello@${provider === 'google' ? 'gmail.com' : 'icloud.com'}`,
        'Amara',
        'Bello',
      )
      return current
    },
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
  const member = memberFrom(me.email, me.first_name, me.last_name)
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

/** Turns API refusals into errors the forms know how to show. */
function explain(error: unknown, context: 'signIn' | 'signUp' | 'code'): never {
  if (!isApiError(error)) throw error
  if (context === 'signIn' && error.code === 'email_password_mismatch') {
    throw new AuthError('wrong_password', WRONG_PASSWORD, 'password')
  }
  if (context === 'signUp' && error.code === 'email_taken') {
    throw new AuthError('email_taken', EMAIL_TAKEN, 'email')
  }
  if (context === 'code') throw new AuthError('wrong_code', error.message, 'code')
  const passwordMessage = error.fieldErrors.password ?? error.fieldErrors.new_password
  if (passwordMessage) throw new AuthError('invalid', passwordMessage, 'password')
  if (error.fieldErrors.email) throw new AuthError('invalid', error.fieldErrors.email, 'email')
  throw new AuthError('invalid', error.message)
}

/**
 * A throwaway password for the moments between "enter your email" and "create a password".
 * The API's sign-up needs a password up front, so the account starts with this one, kept only in
 * memory, and the member's own password replaces it as soon as the email is confirmed.
 */
function temporaryPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return `${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}-Sw1!`
}

function createApiAuth(): AuthService {
  let bridgePassword: string | null = null

  return {
    restoresSession: true,
    restore: async () => {
      const session = await getAuthSession().catch(() => null)
      return session && isSignedIn(session) ? loadMember() : null
    },
    signIn: async (email, password) => {
      const answer = await login(email, password).catch((error: unknown) =>
        explain(error, 'signIn'),
      )
      if (isSignedIn(answer)) return loadMember()
      if (pendingFlow(answer) === 'verify_email') {
        throw new AuthError(
          'unavailable',
          'Please confirm your email first: we’ve sent you a code.',
        )
      }
      throw new AuthError('unavailable', 'Two-step sign-in isn’t available on the web yet.')
    },
    startSignUp: async (email) => {
      const password = temporaryPassword()
      await signup(email, password).catch((error: unknown) => explain(error, 'signUp'))
      bridgePassword = password
    },
    confirmEmail: async (code) => {
      const answer = await verifyEmail(code).catch((error: unknown) => explain(error, 'code'))
      if (!isSignedIn(answer)) throw new AuthError('invalid', 'Please sign in to continue.', 'code')
      return loadMember()
    },
    resendCode: async () => {
      await resendEmailCode()
    },
    setPassword: async (password) => {
      if (!bridgePassword) throw new AuthError('invalid', 'Please start again.', 'password')
      await changePassword(bridgePassword, password).catch((error: unknown) =>
        explain(error, 'signUp'),
      )
      bridgePassword = null
    },
    saveProfile: async ({ firstName, lastName, shoppingFrom }) => {
      await updateMe({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        ...(shoppingFrom === 'nigeria' ? { country: 'NG' } : {}),
      })
      return loadMember()
    },
    finishSignUp: async ({ marketing, termsAccepted }) => {
      if (termsAccepted) {
        const { results } = await listLegalDocuments()
        const owed = results.filter(
          (text) =>
            (text.kind === 'terms_of_service' || text.kind === 'privacy_policy') &&
            text.accepted !== true,
        )
        await Promise.all(owed.map((text) => acceptLegalDocument(text.kind, text.version)))
      }
      // Refused until a privacy policy is published; the choice can be made again in Settings.
      if (marketing) await grantConsent('marketing').catch(() => undefined)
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
