import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { routes } from '@/shared/config'
import { useSession } from '../model/useSession'

/** Sends visitors to sign in, then back to where they were. Members see the children. */
export function RequireSignIn({ children }: { children: ReactNode }) {
  const { user, status } = useSession()
  const location = useLocation()

  // Don't bounce a member to sign-in while their existing login is still being checked.
  if (!user && status === 'restoring') {
    return <div aria-busy="true" className="min-h-[60vh]" />
  }
  if (!user) {
    return (
      <Navigate
        to={routes.signIn}
        replace
        state={{ from: `${location.pathname}${location.search}`, membersOnly: true }}
      />
    )
  }
  return children
}
