import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { SessionUser } from '../data/session.mock'
import { authService as defaultAuthService, type AuthService } from './authService'
import { SessionContext, type SessionContextValue } from './sessionContext'

interface SessionProviderProps {
  children: ReactNode
  /** Starting session; visitors are signed out by default. */
  initialUser?: SessionUser | null
  /** Where accounts live; placeholder accounts unless the app runs against the API. */
  auth?: AuthService
}

/** Holds who is signed in, restoring an existing login when the app opens. */
export function SessionProvider({
  children,
  initialUser = null,
  auth = defaultAuthService,
}: SessionProviderProps) {
  const [user, setUser] = useState<SessionUser | null>(initialUser)
  const [restoring, setRestoring] = useState(initialUser === null && auth.restoresSession)

  useEffect(() => {
    if (!restoring) return undefined
    let active = true
    auth
      .restore()
      .catch(() => null)
      .then((restored) => {
        if (!active) return
        if (restored) setUser((current) => current ?? restored)
        setRestoring(false)
      })
    return () => {
      active = false
    }
  }, [auth, restoring])

  const refresh = useCallback(async () => {
    const restored = await auth.restore().catch(() => null)
    // Placeholder accounts don't always know who is signed in: keep the session then.
    if (restored) setUser((current) => (current ? restored : current))
  }, [auth])

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      status: restoring ? 'restoring' : 'ready',
      auth,
      signIn: setUser,
      signOut: () => {
        setUser(null)
        void auth.signOut()
      },
      setMode: (mode) => setUser((current) => (current ? { ...current, mode } : current)),
      enableRole: (role, summary) =>
        setUser((current) =>
          current
            ? { ...current, roles: { ...current.roles, [role]: { enabled: true, summary } } }
            : current,
        ),
      updateUser: (patch) => setUser((current) => (current ? { ...current, ...patch } : current)),
      refresh,
    }),
    [user, restoring, auth, refresh],
  )

  return <SessionContext value={value}>{children}</SessionContext>
}
