/** Which unpaid order, saved in this browser tab, checkout should keep, and which to cancel. */

const sameIds = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((id, index) => id === b[index])

/**
 * The unpaid order saved from an earlier visit: still current if it holds exactly this bag,
 * stale if she changed the bag since (then it must be cancelled, or it keeps holding its pieces
 * and a new order for any of them is refused).
 */
export function splitStoredPending<T extends { listingIds: readonly string[] }>(
  stored: T | null,
  bagIds: readonly string[],
): { current: T | null; stale: T | null } {
  if (!stored) return { current: null, stale: null }
  return sameIds(stored.listingIds, bagIds)
    ? { current: stored, stale: null }
    : { current: null, stale: stored }
}
