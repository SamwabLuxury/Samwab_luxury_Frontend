import { createContext } from 'react'
import type { AccountMode, SessionUser } from '../data/session.mock'

export type OptionalRole = keyof SessionUser['roles']

export interface SessionContextValue {
  /** The signed-in member, or null for a visitor. */
  user: SessionUser | null
  signIn: (user: SessionUser) => void
  signOut: () => void
  /** Switch between buying, selling and bidding (only for roles the member has enabled). */
  setMode: (mode: AccountMode) => void
  /** Switches on selling or bidding once its onboarding is finished, with a fresh summary line. */
  enableRole: (role: OptionalRole, summary: string) => void
}

export const SessionContext = createContext<SessionContextValue | null>(null)
