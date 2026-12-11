import type { ReactNode } from 'react'
import { Navigate } from '@/shared/router'
import type { OptionalRole } from '../model/sessionContext'
import { useSession } from '../model/useSession'
import { RequireSignIn } from './RequireSignIn'

interface RequireRoleProps {
  role: OptionalRole
  /** Where members without the role go to set it up. */
  setUpAt: string
  /**
   * Where signed-out visitors go instead of the sign-in dialog, e.g. the public "Sell with us"
   * page for the selling desk (F15). Without it they are asked to sign in.
   */
  signedOutAt?: string
  children: ReactNode
}

/** Signed-in members with the role see the children; others are sent to set it up. */
export function RequireRole({ role, setUpAt, signedOutAt, children }: RequireRoleProps) {
  const { user, status } = useSession()
  if (signedOutAt && !user && status !== 'restoring') {
    return <Navigate to={signedOutAt} replace />
  }
  return (
    <RequireSignIn>
      {user?.roles[role].enabled ? children : <Navigate to={setUpAt} replace />}
    </RequireSignIn>
  )
}
