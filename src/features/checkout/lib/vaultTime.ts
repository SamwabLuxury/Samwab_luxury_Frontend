/**
 * Times at the vault (Figma 08b, backend E46). Pickups are booked in the vault's own timezone
 * (Chicago), whatever the buyer's device says, so every time here is read and written in it.
 */

import type { HandOver, OpenDay } from '../types'

const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const
const FULL_DAYS: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
}

/** The parts of an instant as the clock on the wall in `timeZone` shows it. */
function wallClock(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
  }).formatToParts(instant)
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? ''
  return {
    year: Number(get('year')),
    month: Number(get('month')),
    day: Number(get('day')),
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    weekday: get('weekday'),
  }
}

/** The instant that is `date` ("2026-11-20") at `time` ("14:00") in `timeZone`, as ISO (UTC). */
export function zonedIso(date: string, time: string, timeZone: string): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  const asUtc = Date.UTC(year, month - 1, day, hour, minute)
  // Read that UTC instant on the zone's clock: the difference is the zone's offset then.
  const seen = wallClock(new Date(asUtc), timeZone)
  const seenUtc = Date.UTC(seen.year, seen.month - 1, seen.day, seen.hour, seen.minute)
  return new Date(asUtc - (seenUtc - asUtc)).toISOString()
}

/** "14:00" on the vault's clock. */
export function clockAt(iso: string, timeZone: string): string {
  const { hour, minute } = wallClock(new Date(iso), timeZone)
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/** "Fri 20 Nov, 14:00" on the vault's clock (the Figma's form). */
export function pickupLabel(iso: string, timeZone: string): string {
  const date = new Date(iso)
  const month = new Intl.DateTimeFormat('en-GB', { timeZone, month: 'short' }).format(date)
  const { day, weekday } = wallClock(date, timeZone)
  return `${weekday} ${day} ${month}, ${clockAt(iso, timeZone)}`
}

/** "Fri 20 Nov at 14:00", for sentences. */
export function pickupPhrase(iso: string, timeZone: string): string {
  return pickupLabel(iso, timeZone).replace(', ', ' at ')
}

/** The day chip: "FRI" and "20" for an open day. */
export function dayChip(day: OpenDay, timeZone: string): { weekday: string; date: number } {
  const { day: date, weekday } = wallClock(new Date(day.opensAt), timeZone)
  return { weekday, date }
}

/** "24-hour" times only: "9:30", "09:30" and "14:00" are fine; "2pm" is not. */
export function parseClock(text: string): string | null {
  const match = /^\s*(\d{1,2})[:.](\d{2})\s*$/.exec(text)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return null
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

export interface HoursRow {
  days: string
  hours: string
}

/**
 * The hours as rows for the card: "Mon–Fri 10:00–18:00, Sat 10:00–14:00" becomes
 * Mon–Fri · 10:00–18:00, Saturday · 10:00–14:00, Sunday · Closed.
 */
export function hoursRows(hours: string): HoursRow[] {
  if (!hours.trim()) return []
  const open = new Set<string>()
  const rows: HoursRow[] = hours.split(',').map((part) => {
    const text = part.trim()
    const space = text.indexOf(' ')
    const days = space > 0 ? text.slice(0, space) : text
    const range = days.split(/[–-]/)
    const first = SHORT_DAYS.indexOf(range[0] as (typeof SHORT_DAYS)[number])
    const last = SHORT_DAYS.indexOf((range[1] ?? range[0]) as (typeof SHORT_DAYS)[number])
    if (first >= 0) SHORT_DAYS.slice(first, last + 1).forEach((day) => open.add(day))
    return {
      days: range.length === 1 ? (FULL_DAYS[days] ?? days) : days,
      hours: text.slice(space + 1),
    }
  })
  for (const day of SHORT_DAYS) {
    if (!open.has(day)) rows.push({ days: FULL_DAYS[day] as string, hours: 'Closed' })
  }
  return rows
}

/** "Kelly" from "Kelly 28, Gold Togo"; "Classic Flap" from "Classic Flap, Black". */
export function shortPieceName(name: string): string {
  const head = name.split(',')[0]?.trim() ?? name
  return head.replace(/\s+\d+$/, '') || name
}

/** Where a carrier lets anyone follow a parcel; undefined for "Other" couriers. */
export function trackingUrl(carrier: string, tracking: string): string | undefined {
  const number = encodeURIComponent(tracking.replace(/\s+/g, ''))
  if (!number) return undefined
  switch (carrier.trim().toLowerCase()) {
    case 'ups':
      return `https://www.ups.com/track?tracknum=${number}`
    case 'fedex':
      return `https://www.fedex.com/fedextrack/?trknbr=${number}`
    case 'usps':
      return `https://tools.usps.com/go/TrackConfirmAction?tLabels=${number}`
    case 'dhl':
      return `https://www.dhl.com/us-en/home/tracking.html?tracking-id=${number}`
    default:
      return undefined
  }
}

/** The vault's hours as the backend sets them by default (E46), for placeholder orders. */
const DEMO_HOURS: Record<number, [string, string] | null> = {
  0: null,
  1: ['10:00', '18:00'],
  2: ['10:00', '18:00'],
  3: ['10:00', '18:00'],
  4: ['10:00', '18:00'],
  5: ['10:00', '18:00'],
  6: ['10:00', '14:00'],
}

/** A hand-over like the API's, for the placeholder data the site runs on in development. */
export function demoHandOver(now: Date = new Date()): HandOver {
  const timeZone = 'America/Chicago'
  const openDays: OpenDay[] = []
  const today = wallClock(now, timeZone)
  for (let offset = 0; offset < 14 && openDays.length < 5; offset += 1) {
    const day = new Date(Date.UTC(today.year, today.month - 1, today.day + offset, 12))
    const hours = DEMO_HOURS[day.getUTCDay()]
    if (!hours) continue
    const date = day.toISOString().slice(0, 10)
    const opensAt = zonedIso(date, hours[0], timeZone)
    const closesAt = zonedIso(date, hours[1], timeZone)
    if (new Date(closesAt) > now) openDays.push({ date, opensAt, closesAt })
  }
  return {
    vault: 'Vault 1',
    place: 'Illinois',
    address: null,
    timezone: timeZone,
    hours: 'Mon–Fri 10:00–18:00, Sat 10:00–14:00',
    openDays,
  }
}
