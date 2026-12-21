/**
 * Profile and security calls (backend build E35). Profile fields are /api/v1/me/ (problem+json
 * errors); devices, two-step and reauthentication are django-allauth's browser API
 * (/_allauth/browser/v1/). Shapes are copied from the backend's answers.
 */
import { apiRequest } from '@/shared/api'

const ALLAUTH = '/_allauth/browser/v1'

export interface ProfileDto {
  email: string
  first_name: string
  last_name: string
  mfa_enabled: boolean
  email_verified: boolean
  /** "+19175550142"; empty when she hasn't given one. */
  whatsapp_number: string
  /** Empty: receipts use her name. */
  receipt_name: string
  /** One of her saved addresses (its id), or null. */
  billing_address: string | null
  /** Brand slugs, A to Z. */
  followed_houses: string[]
  /** When she joined (backend E37); missing from a backend before E37. */
  date_joined?: string
}

export type ProfilePatchDto = Partial<
  Pick<
    ProfileDto,
    | 'first_name'
    | 'last_name'
    | 'whatsapp_number'
    | 'receipt_name'
    | 'billing_address'
    | 'followed_houses'
  >
>

export function getProfile(signal?: AbortSignal) {
  return apiRequest<ProfileDto>('/api/v1/me/', { ...(signal ? { signal } : {}) })
}

export function patchProfile(patch: ProfilePatchDto) {
  return apiRequest<ProfileDto>('/api/v1/me/', { method: 'PATCH', body: patch })
}

export interface CodeSentDto {
  sent_to: string
  resend_after_seconds: number
}

/** Sends a code to the new address; nothing changes until it is entered. */
export function startEmailChange(email: string) {
  return apiRequest<CodeSentDto>('/api/v1/me/email/change/', { method: 'POST', body: { email } })
}

export function confirmEmailChange(code: string) {
  return apiRequest<ProfileDto>('/api/v1/me/email/change/confirm/', {
    method: 'POST',
    body: { code },
  })
}

export type ActivityKind =
  | 'signed_in'
  | 'password_set'
  | 'password_changed'
  | 'password_reset'
  | 'two_step_on'
  | 'two_step_off'
  | 'recovery_codes_made'
  | 'email_changed'

export interface ActivityDto {
  kind: ActivityKind
  at: string
  /** The browser's user agent; empty when unknown. Never her IP address. */
  device: string
}

/** Her last 20 account events, newest first. */
export function listActivity(signal?: AbortSignal) {
  return apiRequest<ActivityDto[]>('/api/v1/me/activity/', { ...(signal ? { signal } : {}) })
}

interface Envelope<T> {
  status: number
  data: T
}

/** E61: a sign-in from a new device to ask her about ("Was this you?"); nulls when none. */
export interface NewSignInDto {
  device: string | null
  at: string | null
}

export function getNewSignIn(signal?: AbortSignal) {
  return apiRequest<NewSignInDto>('/api/v1/me/new-sign-in/', { ...(signal ? { signal } : {}) })
}

export function confirmNewSignIn() {
  return apiRequest<void>('/api/v1/me/new-sign-in/confirm/', { method: 'POST' })
}

export interface SessionDto {
  id: number
  user_agent: string
  /** Seconds since 1970. */
  created_at: number
  is_current: boolean
}

/** Where she is signed in (sessions from before build E35 are not listed). */
export async function listSessions(signal?: AbortSignal) {
  const answer = await apiRequest<Envelope<SessionDto[]>>(`${ALLAUTH}/auth/sessions`, {
    ...(signal ? { signal } : {}),
  })
  return answer.data
}

export async function endSessions(ids: readonly number[]) {
  await apiRequest<unknown>(`${ALLAUTH}/auth/sessions`, {
    method: 'DELETE',
    body: { sessions: ids },
  })
}

export type AuthenticatorDto =
  | { type: 'totp'; created_at: number; last_used_at: number | null }
  | {
      type: 'recovery_codes'
      created_at: number
      last_used_at: number | null
      total_code_count: number
      unused_code_count: number
    }

export async function listAuthenticators(signal?: AbortSignal) {
  const answer = await apiRequest<Envelope<AuthenticatorDto[]>>(
    `${ALLAUTH}/account/authenticators`,
    { ...(signal ? { signal } : {}) },
  )
  return answer.data
}

/** allauth answers 401 with a "reauthenticate" flow when a change needs her password again. */
export class ReauthenticationRequired extends Error {
  constructor() {
    super('Enter your password to continue.')
    this.name = 'ReauthenticationRequired'
  }
}

interface FlowsAnswer {
  status: number
  data?: { flows?: { id: string }[] }
  meta?: { secret?: string; totp_url?: string }
}

function needsReauthentication(answer: FlowsAnswer): boolean {
  return (
    answer.status === 401 && (answer.data?.flows ?? []).some((flow) => flow.id === 'reauthenticate')
  )
}

/** The key for a new authenticator: allauth answers 404 with it while two-step is off. */
export async function getTotpSetup() {
  const answer = await apiRequest<FlowsAnswer>(`${ALLAUTH}/account/authenticators/totp`, {
    answerStatuses: [404],
  })
  const secret = answer.meta?.secret
  const url = answer.meta?.totp_url
  if (!secret || !url) throw new Error('Two-step sign-in is already on.')
  return { secret, url }
}

async function withReauthentication<T>(call: () => Promise<FlowsAnswer & { data?: T }>) {
  const answer = await call()
  if (needsReauthentication(answer)) throw new ReauthenticationRequired()
  return answer
}

export function activateTotp(code: string) {
  return withReauthentication(() =>
    apiRequest<FlowsAnswer>(`${ALLAUTH}/account/authenticators/totp`, {
      method: 'POST',
      body: { code },
      answerStatuses: [401],
    }),
  )
}

export function deactivateTotp() {
  return withReauthentication(() =>
    apiRequest<FlowsAnswer>(`${ALLAUTH}/account/authenticators/totp`, {
      method: 'DELETE',
      answerStatuses: [401],
    }),
  )
}

interface RecoveryCodesDto {
  total_code_count: number
  unused_code_count: number
  unused_codes: string[]
}

export async function getRecoveryCodes() {
  const answer = await withReauthentication<RecoveryCodesDto>(() =>
    apiRequest<FlowsAnswer & { data?: RecoveryCodesDto }>(
      `${ALLAUTH}/account/authenticators/recovery-codes`,
      { answerStatuses: [401] },
    ),
  )
  return (answer.data as RecoveryCodesDto | undefined)?.unused_codes ?? []
}

export async function regenerateRecoveryCodes() {
  await withReauthentication(() =>
    apiRequest<FlowsAnswer>(`${ALLAUTH}/account/authenticators/recovery-codes`, {
      method: 'POST',
      answerStatuses: [401],
    }),
  )
  return getRecoveryCodes()
}

/** Her password again, for changes allauth guards (two-step, recovery codes). */
export async function reauthenticate(password: string) {
  await apiRequest<unknown>(`${ALLAUTH}/auth/reauthenticate`, {
    method: 'POST',
    body: { password },
  })
}

export async function changePassword(currentPassword: string, newPassword: string) {
  await apiRequest<unknown>(`${ALLAUTH}/account/password/change`, {
    method: 'POST',
    body: { current_password: currentPassword, new_password: newPassword },
  })
}
