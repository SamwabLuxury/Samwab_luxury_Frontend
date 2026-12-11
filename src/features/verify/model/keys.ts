/** Cache keys for passports on the verify pages, shared by the hooks and the server's prefetch. */
export const verifyKeys = {
  /** One passport's custody record (/verify/{code}). */
  record: (code: string) => `passport-record:${code.toLowerCase()}`,
}
