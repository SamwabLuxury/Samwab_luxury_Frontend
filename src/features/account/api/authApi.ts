/**
 * Sign-up, sign-in and the member's account, from the Samwab API (build E26).
 * Sign-in calls are django-allauth's browser API (/_allauth/browser/v1/, errors in allauth's
 * shape); account calls are /api/v1/ (problem+json). Both are turned into ApiError.
 */
import { apiRequest, type Paginated } from '@/shared/api'

const AUTH = '/_allauth/browser/v1/auth'
const ACCOUNT = '/_allauth/browser/v1/account'

/** allauth answers 401 to mean "signed out" or "a step is still pending", not a failure. */
const AUTH_ANSWERS = [401] as const

export interface AuthFlow {
  id: 'login' | 'signup' | 'mfa_authenticate' | 'password_reset_by_code' | string
  is_pending?: boolean
}

export interface AuthAnswer {
  status: number
  data?: {
    user?: { id: string; display: string; email: string; has_usable_password: boolean }
    flows?: AuthFlow[]
  }
  meta?: { is_authenticated: boolean }
}

export const isSignedIn = (answer: AuthAnswer) => answer.meta?.is_authenticated === true

export const pendingFlow = (answer: AuthAnswer) =>
  answer.data?.flows?.find((flow) => flow.is_pending)?.id

// --- Session ---------------------------------------------------------------------------------

/** 200 with the user when signed in, 401 when not. */
export function getAuthSession() {
  return apiRequest<AuthAnswer>(`${AUTH}/session`, { answerStatuses: AUTH_ANSWERS })
}

/** Signs in; with two-step on, answers 401 with `mfa_authenticate` pending. */
export function login(email: string, password: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/login`, {
    method: 'POST',
    body: { email, password },
    answerStatuses: AUTH_ANSWERS,
  })
}

/** The 6-digit code from her authenticator app, after a login that asked for it. */
export function authenticateTwoStep(code: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/2fa/authenticate`, {
    method: 'POST',
    body: { code },
    answerStatuses: AUTH_ANSWERS,
  })
}

/** Signs out (answers 401: signed out). */
export function logout() {
  return apiRequest<AuthAnswer>(`${AUTH}/session`, {
    method: 'DELETE',
    answerStatuses: AUTH_ANSWERS,
  })
}

// --- Sign-up ---------------------------------------------------------------------------------

/**
 * Sign-up step 1: creates the account with the email alone and signs her in; a 6-digit code is
 * emailed. `terms_accepted` records "By creating an account you agree to the Terms…".
 */
export function signup(email: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/signup`, {
    method: 'POST',
    body: { email, terms_accepted: true },
    answerStatuses: AUTH_ANSWERS,
  })
}

/** Confirms the signed-in member's email with the emailed code; answers her account. */
export function verifyEmailCode(code: string) {
  return apiRequest<MeDto>('/api/v1/me/email/verify/', { method: 'POST', body: { code } })
}

export interface CodeSent {
  sent_to: string
  /** Seconds before another code may be asked for. */
  resend_after_seconds: number
}

/** Emails a fresh verification code (sign-up step 2 and My Vault's "Verify your email"). */
export function sendEmailCode() {
  return apiRequest<CodeSent>('/api/v1/me/email/send-code/', { method: 'POST' })
}

/**
 * Sets a password. The first time (sign-up step 3) there is no current one; changing it later
 * needs the current password too.
 */
export function changePassword(newPassword: string, currentPassword?: string) {
  return apiRequest<AuthAnswer>(`${ACCOUNT}/password/change`, {
    method: 'POST',
    body: {
      new_password: newPassword,
      ...(currentPassword ? { current_password: currentPassword } : {}),
    },
    answerStatuses: AUTH_ANSWERS,
  })
}

// --- Forgot password --------------------------------------------------------------------------

/**
 * Emails a 6-digit reset code. Always answers 401 with `password_reset_by_code` pending, whether
 * or not the address has an account.
 */
export function requestPasswordReset(email: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/password/request`, {
    method: 'POST',
    body: { email },
    answerStatuses: AUTH_ANSWERS,
  })
}

/** Checks a reset code before asking for the new password (400 wrong, 409 expired). */
export function checkPasswordResetCode(code: string) {
  return apiRequest<unknown>(`${AUTH}/password/reset`, {
    headers: { 'X-Password-Reset-Key': code },
  })
}

/** Sets the new password with the code; signs her in and signs out her other devices. */
export function resetPassword(code: string, password: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/password/reset`, {
    method: 'POST',
    body: { key: code, password },
    answerStatuses: AUTH_ANSWERS,
  })
}

// --- The account -------------------------------------------------------------------------------

export type MeRole =
  | 'owner'
  | 'dealer'
  | 'intake_staff'
  | 'reviewer'
  | 'catalog_editor'
  | 'partner'
  | 'support'
  | 'finance'
  | 'admin'

export interface MeDto {
  id: string
  email: string
  first_name: string
  last_name: string
  /** Two-letter code (ISO 3166-1), or empty. */
  country: string
  locale: string
  timezone: string
  roles: MeRole[]
  signup_intent: 'buyer' | 'owner' | 'dealer'
  /** Screens still owed, e.g. accept_terms once new terms are published. */
  next_steps: string[]
  verification_tier: number
  mfa_enabled: boolean
  /** False after "Verify later", until the emailed code is entered. */
  email_verified: boolean
}

export type MePatch = Partial<Pick<MeDto, 'first_name' | 'last_name' | 'locale'>>

export function getMe() {
  return apiRequest<MeDto>('/api/v1/me/')
}

export function updateMe(patch: MePatch) {
  return apiRequest<MeDto>('/api/v1/me/', { method: 'PATCH', body: patch })
}

export interface AddressDto {
  id: string
  label: string
  recipient_name: string
  line1: string
  line2: string | null
  city: string
  region: string
  postal_code: string
  country: string
  phone: string | null
  is_default: boolean
}

export function listAddresses() {
  return apiRequest<Paginated<AddressDto>>('/api/v1/me/addresses/')
}

/** A new delivery address. `country` is a two-letter code such as US. */
export interface NewAddressDto {
  label?: string
  recipient_name: string
  line1: string
  line2?: string | null
  city: string
  region?: string
  postal_code?: string
  country: string
  phone?: string
  is_default?: boolean
}

/**
 * Adds an address. The first one becomes the default; `is_default: true` makes a later one the
 * default instead. At most 20 (422 address_limit_reached).
 */
export function createAddress(address: NewAddressDto) {
  return apiRequest<AddressDto>('/api/v1/me/addresses/', { method: 'POST', body: address })
}

/**
 * Changes a saved address, sending only what changes (build E33). `is_default: true` makes it the
 * default; `is_default: false` on her default is refused (422 default_address_needed).
 */
export function updateAddress(id: string, changes: Partial<NewAddressDto>) {
  return apiRequest<AddressDto>(`/api/v1/me/addresses/${encodeURIComponent(id)}/`, {
    method: 'PATCH',
    body: changes,
  })
}

/**
 * Removes a saved address (204). If it was her default, her newest other address becomes the
 * default, so read the list again afterwards. Past orders keep their own copy.
 */
export function deleteAddress(id: string) {
  return apiRequest<void>(`/api/v1/me/addresses/${encodeURIComponent(id)}/`, { method: 'DELETE' })
}
