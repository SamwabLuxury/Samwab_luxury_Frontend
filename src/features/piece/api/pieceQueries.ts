/**
 * The keys a piece page reads under, shared by `usePiece` and the server (which renders the
 * page with its listing and passport already in it, src/server/prefetch.ts).
 */
export const pieceKeys = {
  listing: (pieceId: string) => `listing:${pieceId}`,
  passport: (code: string) => `passport-record:${code.toLowerCase()}`,
} as const
