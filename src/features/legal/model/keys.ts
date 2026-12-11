/** Cache keys for the legal texts, shared by the hooks and the server's prefetch. */
export const legalKeys = {
  /** The texts in force, for one member (by email) or a visitor. */
  list: (email?: string | null) => `legal:${email ?? 'visitor'}`,
  /** One text in force, for one member or a visitor. */
  document: (kind: string, email?: string | null) => `legal:${kind}:${email ?? 'visitor'}`,
}
