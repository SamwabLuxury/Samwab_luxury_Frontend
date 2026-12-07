export interface CountdownParts {
  days: number
  hours: number
  minutes: number
  seconds: number
  /** Whole hours remaining, ignoring days (e.g. 1 day 2 h → 26). */
  totalHours: number
  isComplete: boolean
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/** Splits the time left until `target` into display units. Never returns negative values. */
export function getCountdownParts(target: Date, now: number): CountdownParts {
  const remaining = Math.max(0, target.getTime() - now)
  return {
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / 1000),
    totalHours: Math.floor(remaining / HOUR),
    isComplete: remaining === 0,
  }
}

/**
 * Drops are presented live from the vault in Illinois, so their times are Illinois time
 * (America/Chicago) for everyone, and the server and the browser write them the same way.
 */
export const DROP_TIME_ZONE = 'America/Chicago'

/**
 * Formats a drop time the way the brand writes it:
 * "Thursday, 18:00" (long) or "Thu 18:00" (short).
 */
export function formatDropTime(date: Date, style: 'long' | 'short' = 'long'): string {
  const locale = 'en-GB'
  const weekday = date.toLocaleDateString(locale, { weekday: style, timeZone: DROP_TIME_ZONE })
  const time = date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: DROP_TIME_ZONE,
  })
  return style === 'long' ? `${weekday}, ${time}` : `${weekday} ${time}`
}
