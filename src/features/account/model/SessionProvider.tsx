import { useMemo, useState, type ReactNode } from 'react'
import type { SessionUser } from '../data/session.mock'
import { SessionContext, type SessionContextValue } from './sessionContext'

interface SessionProviderProps {
  children: ReactNode
  /** Starting session; visitors are signed out by default. */
  initialUser?: SessionUser | null
}

/** Holds who is signed in. Swap the internals for real authentication later; consumers won't change. */
export function SessionProvider({ children, initialUser = null }: SessionProviderProps) {
  const [user, setUser] = useState<SessionUser | null>(initialUser)

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      signIn: setUser,
      signOut: () => setUser(null),
      setMode: (mode) => setUser((current) => (current ? { ...current, mode } : current)),
      enableRole: (role, summary) =>
        setUser((current) =>
          current
            ? { ...current, roles: { ...current.roles, [role]: { enabled: true, summary } } }
            : current,
        ),
    }),
    [user],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
