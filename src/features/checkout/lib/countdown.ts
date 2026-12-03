/** Whole seconds from now until `until` (ISO timestamp), never below zero. */
export function secondsUntil(until: string, now = Date.now()): number {
  return Math.max(0, Math.ceil((Date.parse(until) - now) / 1000))
}

/** "14:32": minutes and seconds left on the hold. */
export function formatCountdown(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}
