/**
 * The API's clock, as told by the `Date` header on its answers. Deadlines the server enforces
 * (the 12-hour return window, the payment hold) count down from its time, not the phone's,
 * since a phone's clock can be wrong.
 */
let offsetMs = 0

/** Records the server's time from an answer's `Date` header (whole seconds). */
export function noteServerDate(header: string | null, receivedAt = Date.now()): void {
  if (!header) return
  const serverTime = Date.parse(header)
  if (Number.isNaN(serverTime)) return
  // The header drops milliseconds, so differences under a second are noise.
  const offset = serverTime - receivedAt
  offsetMs = Math.abs(offset) < 1_000 ? 0 : offset
}

/** Now, by the server's clock (milliseconds since 1970). */
export function serverNow(): number {
  return Date.now() + offsetMs
}

/** For tests. */
export function resetServerClock(): void {
  offsetMs = 0
}
