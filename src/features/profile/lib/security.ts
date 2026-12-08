import { describeDevice } from './device'
import type { ActivityEntry } from '../model/types'

const PASSWORD_KINDS = new Set(['password_set', 'password_changed', 'password_reset'])

/** When her password was last set or changed, from her recent activity. */
export function lastPasswordChange(activity: readonly ActivityEntry[]): string | null {
  return activity.find((entry) => PASSWORD_KINDS.has(entry.kind))?.at ?? null
}

/** One line of "Recent activity". */
export function describeActivity(entry: ActivityEntry): string {
  const device = entry.userAgent ? describeDevice(entry.userAgent).label : null
  switch (entry.kind) {
    case 'signed_in':
      return device ? `Signed in · ${device}` : 'Signed in'
    case 'password_set':
      return 'Password set'
    case 'password_changed':
      return 'Password changed'
    case 'password_reset':
      return 'Password reset with a code'
    case 'two_step_on':
      return 'Two-step turned on'
    case 'two_step_off':
      return 'Two-step turned off'
    case 'recovery_codes_made':
      return 'New recovery codes made'
    case 'email_changed':
      return 'Email changed'
  }
}

const NUMBERS = ['None', 'One', 'Two', 'Three'] as const

/** "Two of three locks are on." */
export function locksSentence(on: number): string {
  return on === 3
    ? 'All locks are on.'
    : `${NUMBERS[on] ?? on} of three locks ${on === 1 ? 'is' : 'are'} on.`
}
