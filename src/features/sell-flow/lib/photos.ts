import type { SellStatus, Slot, Submission, PhoneSession } from '../api/sellApi'
import { RETAKE_SHORT } from '../data/shots'

const WORDS = [
  'No',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
]

/** "Eleven", "Two": numbers as the Figma writes them in sentences (12 and over as digits). */
export function inWords(count: number): string {
  return WORDS[count] ?? String(count)
}

/** "01" for the first slot. */
export function slotNumber(slots: readonly Slot[], code: string): string {
  return String(slots.findIndex((slot) => slot.code === code) + 1).padStart(2, '0')
}

/** The date code slot, which she may say her bag doesn't have (backend E50). */
export const DATE_CODE = 'date_code'

/** Whether this slot needs a photo before the check: required, unless there's no date code. */
export function isNeeded(slot: Slot, submission: Submission): boolean {
  if (slot.code === DATE_CODE && submission.serial_not_found) return false
  return slot.is_required
}

export interface PhotoCounts {
  needed: number
  neededDone: number
  optional: number
  optionalDone: number
}

/** "7 of 9 needed · 0 of 2 optional". */
export function countPhotos(status: SellStatus, submission: Submission): PhotoCounts {
  const needed = status.slots.filter((slot) => isNeeded(slot, submission))
  const optional = status.slots.filter((slot) => !slot.is_required)
  return {
    needed: needed.length,
    neededDone: needed.filter((slot) => slot.state === 'ok').length,
    optional: optional.length,
    optionalDone: optional.filter((slot) => slot.state === 'ok').length,
  }
}

/** Whether she has taken any photo yet: before that, the guide (S3); after, the checklist (S6). */
export function hasStarted(status: SellStatus, submission: Submission): boolean {
  return submission.serial_not_found || status.slots.some((slot) => slot.photo !== null)
}

/** The next slot to take after `code`: one still missing or to retake, needed ones first. */
export function nextSlot(
  status: SellStatus,
  submission: Submission,
  code?: string,
): Slot | undefined {
  const open = (slot: Slot) =>
    slot.code !== code &&
    (slot.state === 'missing' || slot.state === 'retake') &&
    !(slot.code === DATE_CODE && submission.serial_not_found)
  const after = code ? status.slots.findIndex((slot) => slot.code === code) + 1 : 0
  const ordered = [...status.slots.slice(after), ...status.slots.slice(0, after)]
  return (
    ordered.find((slot) => open(slot) && isNeeded(slot, submission)) ??
    ordered.find((slot) => open(slot) && !slot.is_required)
  )
}

/** The needed photos to take again before the check, in order (F20d: named, with why). */
export function retakesNeeded(status: SellStatus, submission: Submission): Slot[] {
  return status.slots.filter((slot) => slot.state === 'retake' && isNeeded(slot, submission))
}

/** The words under a slot in the checklist (S6). */
export function slotStateWords(slot: Slot, status: SellStatus, submission: Submission): string {
  if (slot.state === 'ok') return 'Done'
  if (slot.state === 'checking') return 'Checking…'
  if (slot.state === 'retake') {
    const short = slot.photo?.reason ? RETAKE_SHORT[slot.photo.reason] : undefined
    // E54c: an optional photo that failed doesn't hold up the check; it is left out.
    if (!slot.is_required) return `Optional · ${short ?? 'retake it'} or leave it out`
    return short ? `Retake · ${short}` : 'Retake'
  }
  if (slot.code === DATE_CODE && submission.serial_not_found) return 'Not on this bag'
  if (!slot.is_required) {
    const neededDone = status.slots.every(
      (each) => !isNeeded(each, submission) || each.state === 'ok',
    )
    if (!neededDone) return 'Optional'
    return slot.benefit
      ? `Optional · ${lowerFirst(slot.benefit).replace(/\.$/, '')}`
      : 'Optional · not added'
  }
  // Needed and not taken: "Needed · not taken yet" once she has moved past it.
  const index = status.slots.indexOf(slot)
  const movedPast = status.slots.slice(index + 1).some((each) => each.photo !== null)
  return movedPast ? 'Needed · not taken yet' : 'To take'
}

/** What the link beside a slot says: Take, Retake or Add. */
export function slotAction(slot: Slot, submission: Submission): 'Take' | 'Retake' | 'Add' | null {
  if (slot.state === 'checking') return null
  if (slot.state === 'ok' || slot.state === 'retake') return 'Retake'
  if (!slot.is_required || (slot.code === DATE_CODE && submission.serial_not_found)) return 'Add'
  return 'Take'
}

/**
 * The checklist's notice (S6.2): "Two photos still needed: date code, and a retake of the
 * stitching." Null when nothing needed is missing.
 */
export function stillNeeded(status: SellStatus, submission: Submission): string | null {
  // Photos to take first, then retakes, as the Figma words it ("date code, and a retake of
  // the stitching").
  const needed = status.slots.filter((slot) => isNeeded(slot, submission))
  const parts = [
    ...needed.filter((slot) => slot.state === 'missing').map((slot) => slot.name.toLowerCase()),
    ...needed
      .filter((slot) => slot.state === 'retake')
      .map((slot) => `a retake of the ${slot.name.toLowerCase()}`),
  ]
  if (parts.length === 0) return null
  const list =
    parts.length === 1
      ? parts[0]
      : `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`
  return `${inWords(parts.length)} ${parts.length === 1 ? 'photo' : 'photos'} still needed: ${list}.`
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

/** "3.2 MB" for a chosen file. */
export function fileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

/** The slot to shoot: the code photo first in a session; then what she picked; then the next
 * needed or retake, then the optional ones. Null when everything is in. */
export function currentSlot(session: PhoneSession, picked: string | null): Slot | null {
  const first = session.slots.find((slot) => slot.code === session.first_slot) ?? null
  if (!session.code_photo_taken) return first
  if (picked) return session.slots.find((slot) => slot.code === picked) ?? null
  const open = (slot: Slot) => slot.state === 'missing' || slot.state === 'retake'
  return (
    session.slots.find((slot) => slot.is_required && open(slot)) ??
    session.slots.find((slot) => !slot.is_required && open(slot)) ??
    null
  )
}
