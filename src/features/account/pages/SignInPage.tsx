import { Navigate, useLocation } from '@/shared/router'
import { routes } from '@/shared/config'
import { accountLink } from '../auth/accountLink'

/**
 * /sign-in opens the sign-in modal over the home page, keeping where she was headed, so older
 * links and redirects keep working.
 */
export function SignInPage() {
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const link = accountLink(routes.home, 'sign-in', from ? { from } : {})
  return <Navigate to={link.to} state={link.state} replace />
}
