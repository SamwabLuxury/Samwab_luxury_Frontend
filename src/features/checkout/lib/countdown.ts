import { serverNow } from '@/shared/api'

/** Whole seconds from now (by the server's clock) until `until` (ISO timestamp), never below zero. */
export function secondsUntil(until: string, now = serverNow()): number {
  return Math.max(0, Math.ceil((Date.parse(until) - now) / 1000))
}

/** "14:32": minutes and seconds left; "11:59:30" once there is an hour or more. */
export function formatCountdown(seconds: number): string {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = String(seconds % 60).padStart(2, '0')
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${secs}` : `${minutes}:${secs}`
}
