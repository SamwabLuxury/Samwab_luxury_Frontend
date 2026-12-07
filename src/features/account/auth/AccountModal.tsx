import { useLocation, useNavigate, useSearchParams } from '@/shared/router'
import type { SessionUser } from '../data/session.mock'
import { useSession } from '../model/useSession'
import {
  ACCOUNT_PARAM,
  accountLink,
  isAccountMode,
  withoutAccountParam,
  type AccountMode,
  type AccountState,
} from './accountLink'
import type { AccountToast } from './AccountToast'
import { JoinFlow } from './JoinFlow'
import { ResetFlow } from './ResetFlow'
import { SignInView } from './SignInView'

/** Sign in, join or reset a password over any page, when the URL has ?account=<mode>. */
export function AccountModal() {
  const [params] = useSearchParams()
  const { user } = useSession()
  const location = useLocation()
  const mode = params.get(ACCOUNT_PARAM)
  if (!isAccountMode(mode) || user) return null

  const state = (location.state as AccountState | null) ?? {}
  // A new mode starts from its first step.
  return <AccountFlow key={mode} mode={mode} email={state.email ?? ''} from={state.from} />
}

interface AccountFlowProps {
  mode: AccountMode
  email: string
  from: string | undefined
}

function AccountFlow({ mode, email, from }: AccountFlowProps) {
  const { signIn } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const page = withoutAccountParam(location.pathname, location.search)

  const close = () => navigate(page, { replace: true, preventScrollReset: true })

  /** Signed in: go where she was headed (or stay on this page) and say what happened. */
  const finish = (member: SessionUser, toast?: AccountToast) => {
    navigate(from ?? page, {
      replace: true,
      preventScrollReset: true,
      state: toast ? { toast } : null,
    })
    signIn(member)
  }

  const switchTo = (next: AccountMode, nextEmail: string) => {
    const link = accountLink(page, next, { email: nextEmail, ...(from ? { from } : {}) })
    navigate(link.to, { replace: true, preventScrollReset: true, state: link.state })
  }

  const common = { initialEmail: email, onSwitch: switchTo, onClose: close }
  if (mode === 'join') return <JoinFlow {...common} onJoined={finish} />
  if (mode === 'reset') return <ResetFlow {...common} onReset={finish} />
  return <SignInView {...common} onSignedIn={(member) => finish(member)} />
}
