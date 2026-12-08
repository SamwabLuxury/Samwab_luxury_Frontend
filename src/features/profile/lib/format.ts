/** Dates as the profile screens write them. Times are the member's own (these screens are hers). */
const LOCALE = 'en-GB'

/** "6 Dec 2026". */
export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

/** "November 2026": "Member since" on her profile (backend E37). Illinois time, so a midnight
 * sign-up is the same month for her and for us. */
export function formatMonth(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Chicago',
  })
}

/** "06.12": the activity list's date. */
export function formatShortDay(iso: string): string {
  const date = new Date(iso)
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** "now", "2 days ago", else "12 Nov". */
export function formatSince(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000))
  if (minutes < 10) return 'now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours === 1 ? '1 hour ago' : `${hours} hours ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return days === 1 ? 'yesterday' : `${days} days ago`
  return new Date(iso).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
}

/** "+1 917 555 0142" for a US number; others as stored. */
export function formatPhone(number: string): string {
  const us = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(number)
  return us ? `+1 ${us[1]} ${us[2]} ${us[3]}` : number
}

/** What the API stores: "+19175550142" from "+1 (917) 555-0142". */
export function normalisePhone(typed: string): string {
  return typed.replace(/[\s().-]/g, '')
}
