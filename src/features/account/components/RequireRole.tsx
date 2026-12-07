import type { ReactNode } from 'react'
import { Navigate } from '@/shared/router'
import type { OptionalRole } from '../model/sessionContext'
import { useSession } from '../model/useSession'
import { RequireSignIn } from './RequireSignIn'

interface RequireRoleProps {
  role: OptionalRole
  /** Where members without the role go to set it up. */
  setUpAt: string
  children: ReactNode
}

/** Signed-in members with the role see the children; others are sent to set it up. */
export function RequireRole({ role, setUpAt, children }: RequireRoleProps) {
  const { user } = useSession()
  return (
    <RequireSignIn>
      {user?.roles[role].enabled ? children : <Navigate to={setUpAt} replace />}
    </RequireSignIn>
  )
}
