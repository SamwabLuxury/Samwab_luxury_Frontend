/**
 * The legal texts' server-safe public API: requests and keys only, no React. For
 * src/server/prefetch.ts, which reads the texts in force so /terms arrives with them.
 */
export { getLegalDocument, listLegalDocuments } from './api/legalApi'
export type { LegalDocumentDetailDto, LegalDocumentDto } from './api/legalApi'
export { legalKeys } from './model/keys'
