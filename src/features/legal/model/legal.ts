import { useSession } from '@/features/account'
import { ApiError, useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import {
  acceptLegalDocument,
  getLegalDocument,
  grantConsent,
  listConsents,
  listLegalDocuments,
  withdrawConsent,
  type ConsentDto,
  type ConsentKind,
  type LegalDocumentDetailDto,
  type LegalDocumentDto,
  type LegalKind,
} from '../api/legalApi'

/** What checkout's "I agree to the terms of service and returns policy" covers. */
export const CHECKOUT_KINDS: readonly LegalKind[] = ['terms_of_service', 'returns_policy']

interface LegalService {
  list: (signal?: AbortSignal) => Promise<LegalDocumentDto[]>
  get: (kind: string, signal?: AbortSignal) => Promise<LegalDocumentDetailDto>
  accept: (document: Pick<LegalDocumentDto, 'kind' | 'version'>) => Promise<void>
  consents: (signal?: AbortSignal) => Promise<ConsentDto[]>
  setConsent: (kind: ConsentKind, granted: boolean) => Promise<void>
}

const api: LegalService = {
  list: listLegalDocuments,
  get: getLegalDocument,
  accept: async ({ kind, version }) => {
    await acceptLegalDocument({ document_kind: kind, version })
  },
  consents: async (signal) => (await listConsents(signal)).results,
  setConsent: async (kind, granted) => {
    await (granted ? grantConsent(kind) : withdrawConsent(kind))
  },
}

const notPublished = () =>
  new ApiError({
    status: 404,
    code: 'not_found',
    detail: 'We couldn’t find what you were looking for.',
  })

/** Placeholder data: like the live site today, before the owners publish their texts. */
const placeholder: LegalService = {
  list: async () => [],
  get: async () => {
    throw notPublished()
  },
  accept: async () => {},
  consents: async () => [],
  setConsent: async () => {},
}

export const legal: LegalService = env.dataSource === 'api' ? api : placeholder

/** The texts in force; `accepted` reflects the signed-in member, so the list reloads per member. */
export function useLegalDocuments() {
  const { user } = useSession()
  return useQuery(`legal:${user?.email ?? 'visitor'}`, (signal) => legal.list(signal))
}

export function useLegalDocument(kind: string) {
  const { user } = useSession()
  return useQuery(`legal:${kind}:${user?.email ?? 'visitor'}`, (signal) => legal.get(kind, signal))
}

/** Texts she still has to accept (published, and not accepted in this version). */
export function pendingDocuments(
  documents: readonly LegalDocumentDto[] | undefined,
  kinds?: readonly LegalKind[],
): LegalDocumentDto[] {
  return (documents ?? []).filter(
    (document) => document.accepted === false && (!kinds || kinds.includes(document.kind)),
  )
}

/** Accepts each text in the version she was shown. */
export async function acceptAll(documents: readonly LegalDocumentDto[]): Promise<void> {
  for (const document of documents) await legal.accept(document)
}
