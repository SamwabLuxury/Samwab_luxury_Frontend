/**
 * Sign-up, login and the member's profile, from the Samwab API.
 * Login is django-allauth's browser API (/_allauth/browser/v1/); everything else is /api/v1/.
 */
import { apiRequest, type Paginated } from '@/shared/api'

const AUTH = '/_allauth/browser/v1/auth'

/** allauth answers 401 to mean "signed out" or "a step is still pending", not a failure. */
const AUTH_ANSWERS = [401] as const

export interface AuthFlow {
  id: 'login' | 'signup' | 'verify_email' | 'mfa_authenticate' | string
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

export function getAuthSession() {
  return apiRequest<AuthAnswer>(`${AUTH}/session`, { answerStatuses: AUTH_ANSWERS })
}

export function login(email: string, password: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/login`, {
    method: 'POST',
    body: { email, password },
    answerStatuses: AUTH_ANSWERS,
  })
}

/**
 * Creates the account and emails a 6-digit code; she is signed in once the code is entered.
 * The web app sends a temporary password here and swaps in hers after the code (see authService).
 */
export function signup(email: string, password: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/signup`, {
    method: 'POST',
    body: { email, password },
    answerStatuses: AUTH_ANSWERS,
  })
}

export function verifyEmail(code: string) {
  return apiRequest<AuthAnswer>(`${AUTH}/email/verify`, {
    method: 'POST',
    body: { key: code },
    answerStatuses: AUTH_ANSWERS,
  })
}

/** Sends a fresh code for the sign-up waiting on verification (allauth 65.4+). */
export function resendEmailCode() {
  return apiRequest<AuthAnswer>(`${AUTH}/email/verify/resend`, {
    method: 'POST',
    answerStatuses: AUTH_ANSWERS,
  })
}

export function logout() {
  return apiRequest<AuthAnswer>(`${AUTH}/session`, {
    method: 'DELETE',
    answerStatuses: AUTH_ANSWERS,
  })
}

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
}

export type MePatch = Partial<Pick<MeDto, 'first_name' | 'last_name' | 'country' | 'locale'>>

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

export type LegalKind = 'terms_of_service' | 'privacy_policy' | 'returns_policy'

export interface LegalDocumentDto {
  kind: LegalKind | string
  title: string
  version: string
  effective_at: string
  /** null for visitors; whether this member accepted this version. */
  accepted: boolean | null
}

/** Texts in force. Empty until the owners publish their wording, and then nothing is asked. */
export function listLegalDocuments() {
  return apiRequest<Paginated<LegalDocumentDto>>('/api/v1/legal-documents/')
}

export function acceptLegalDocument(kind: string, version: string) {
  return apiRequest<unknown>('/api/v1/me/legal-acceptances/', {
    method: 'POST',
    body: { document_kind: kind, version },
  })
}

export function grantConsent(kind: 'marketing' | 'training_images') {
  return apiRequest<unknown>(`/api/v1/me/consents/${kind}/`, { method: 'PUT' })
}

/** Replaces the password of the signed-in member (allauth: /account/password/change). */
export function changePassword(currentPassword: string, newPassword: string) {
  return apiRequest<unknown>('/_allauth/browser/v1/account/password/change', {
    method: 'POST',
    body: { current_password: currentPassword, new_password: newPassword },
    answerStatuses: AUTH_ANSWERS,
  })
}
