import { createContext } from 'react'
import type { AccountMode, SessionUser } from '../data/session.mock'
import type { AuthService } from './authService'

export type OptionalRole = keyof SessionUser['roles']

export interface SessionContextValue {
  /** The signed-in member, or null for a visitor. */
  user: SessionUser | null
  /** "restoring" while checking whether this browser is already signed in. */
  status: 'restoring' | 'ready'
  /** Sign-in and sign-up calls, for the account screens. */
  auth: AuthService
  signIn: (user: SessionUser) => void
  signOut: () => void
  /** Switch between buying, selling and bidding (only for roles the member has enabled). */
  setMode: (mode: AccountMode) => void
  /** Switches on selling or bidding once its onboarding is finished, with a fresh summary line. */
  enableRole: (role: OptionalRole, summary: string) => void
  /** Changes the signed-in member in place, e.g. a new default address. */
  updateUser: (patch: Partial<SessionUser>) => void
  /** Reads the member again from where accounts live (after adding an address, accepting terms…). */
  refresh: () => Promise<void>
}

export const SessionContext = createContext<SessionContextValue | null>(null)
