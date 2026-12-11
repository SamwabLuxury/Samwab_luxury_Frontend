const LOCALE = 'en-GB'

/** Parses "YYYY-MM-DD" as a local date (not UTC), so day names never shift by timezone. */
export function parseLocalDate(isoDate: string): Date {
  const [year = 0, month = 1, day = 1] = isoDate.slice(0, 10).split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function toIsoDate(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

/** "Thu 26 Nov" */
export function formatShortDate(date: Date): string {
  return date
    .toLocaleDateString(LOCALE, { weekday: 'short', day: 'numeric', month: 'short' })
    .replace(',', '')
}

/** "18 November 2026" */
export function formatLongDate(date: Date): string {
  return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' })
}

/** "10:21" */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit', hour12: false })
}

/** The next `count` days from `start` (inclusive), skipping Sundays. */
export function upcomingWorkingDays(start: Date, count: number): Date[] {
  const days: Date[] = []
  for (let date = new Date(start); days.length < count; date = addDays(date, 1)) {
    if (date.getDay() !== 0) days.push(date)
  }
  return days
}

/**
 * The vault's own clock (Illinois). Dates that come from the API as instants and are drawn on
 * the server too (passports, legal texts) use it, so the server's HTML and the browser agree
 * wherever the visitor is.
 */
export const VAULT_TIME_ZONE = 'America/Chicago'

/** "18 November 2026", on the vault's calendar. */
export function formatVaultLongDate(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: VAULT_TIME_ZONE,
  })
}

/** "Thu 26 Nov", on the vault's calendar. */
export function formatVaultShortDate(iso: string): string {
  return new Date(iso)
    .toLocaleDateString(LOCALE, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: VAULT_TIME_ZONE,
    })
    .replace(',', '')
}

/** "26.11", on the vault's calendar. */
export function formatVaultDayMonth(iso: string): string {
  return new Date(iso)
    .toLocaleDateString(LOCALE, { day: '2-digit', month: '2-digit', timeZone: VAULT_TIME_ZONE })
    .replace('/', '.')
}

/** "26/11/2026, 10:21:00", on the vault's clock. */
export function formatVaultTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(LOCALE, { timeZone: VAULT_TIME_ZONE })
}
