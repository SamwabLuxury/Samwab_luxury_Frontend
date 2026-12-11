/**
 * Legal texts and consents (API reference, section 11). Staff publish numbered versions of each
 * text; until a kind is published it is left out of the list and nothing is asked for it.
 */
// Direct imports (not '@/shared/api'): the server reads the texts too (src/server/prefetch.ts).
import { apiRequest } from '@/shared/api/client'
import { fetchUpTo } from '@/shared/api/pagination'

export type LegalKind =
  | 'terms_of_service'
  | 'privacy_policy'
  | 'returns_policy'
  | 'authentication_policy'
  | 'consignment_agreement'
  | 'storage_terms'
  | 'buyer_authentication_form'

/** One text in force, without its words. `accepted` is null for a visitor. */
export interface LegalDocumentDto {
  kind: LegalKind
  title: string
  version: string
  effective_at: string
  body_sha256: string
  accepted: boolean | null
}

/** One text with its words: plain text, a blank line between paragraphs. */
export interface LegalDocumentDetailDto extends LegalDocumentDto {
  body: string
}

export interface LegalAcceptanceDto {
  id: string
  document_kind: LegalKind
  version: string
  accepted_at: string
  signed_name: string | null
  order_id: string | null
}

export interface NewLegalAcceptance {
  document_kind: LegalKind
  version: string
  /** Her typed full name, for texts she signs (consignment, buyer authentication form). */
  signed_name?: string
  /** Only for the buyer authentication form, signed per order. */
  order_id?: string
}

export type ConsentKind = 'marketing' | 'training_images'

export interface ConsentDto {
  kind: ConsentKind
  granted: boolean
  granted_at: string | null
}

/** Texts people can read and accept now; `accepted` says whether she accepted that version. */
export async function listLegalDocuments(signal?: AbortSignal): Promise<LegalDocumentDto[]> {
  const { items } = await fetchUpTo<LegalDocumentDto>('/api/v1/legal-documents/', {}, 100, signal)
  return items
}

/** The version in force of one kind, with its body. 404 while nothing is published. */
export function getLegalDocument(kind: string, signal?: AbortSignal) {
  return apiRequest<LegalDocumentDetailDto>(
    `/api/v1/legal-documents/${encodeURIComponent(kind)}/`,
    signal ? { signal } : {},
  )
}

/**
 * Accepts the exact version shown. 409 legal_document_not_current when staff published a newer
 * one meanwhile: fetch the text again and show it.
 */
export function acceptLegalDocument(acceptance: NewLegalAcceptance) {
  return apiRequest<LegalAcceptanceDto>('/api/v1/me/legal-acceptances/', {
    method: 'POST',
    body: acceptance,
  })
}

/** Every consent, given or not. Not paged. */
export function listConsents(signal?: AbortSignal) {
  return apiRequest<{ results: ConsentDto[] }>('/api/v1/me/consents/', signal ? { signal } : {})
}

/** 409 privacy_policy_not_published until a privacy policy is published. */
export function grantConsent(kind: ConsentKind) {
  return apiRequest<ConsentDto>(`/api/v1/me/consents/${kind}/`, { method: 'PUT' })
}

/** Always 204; the history is kept. */
export function withdrawConsent(kind: ConsentKind) {
  return apiRequest<void>(`/api/v1/me/consents/${kind}/`, { method: 'DELETE' })
}
