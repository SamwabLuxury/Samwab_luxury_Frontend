import type { ReactNode } from 'react'
import { Navigate, useLocation } from '@/shared/router'
import { routes } from '@/shared/config'
import { accountLink } from '../auth/accountLink'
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
    const link = accountLink(routes.home, 'sign-in', {
      from: `${location.pathname}${location.search}`,
    })
    return <Navigate to={link.to} state={link.state} replace />
  }
  return children
}
