import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { useShipping } from '@/features/shipping'
import { routes } from '@/shared/config'
import type { SessionUser } from '../data/session.mock'
import { AuthError, type JoinChoices, type Profile } from '../model/authService'
import { useSession } from '../model/useSession'
import { AccountStep } from './AccountStep'
import { CodeStep } from './CodeStep'
import { InterestsStep } from './InterestsStep'
import { JoinPanel } from './JoinPanel'
import { JOIN_PARAM, type JoinState } from './joinLink'
import { PasswordStep } from './PasswordStep'
import { ProfileStep } from './ProfileStep'
import { SignInStep } from './SignInStep'
import type { WelcomeState } from './WelcomeToast'

/** "Join Samwab": opens over any page when the URL has ?join=open. */
export function JoinModal() {
  const [params] = useSearchParams()
  const { user } = useSession()
  const location = useLocation()
  if (params.get(JOIN_PARAM) !== 'open' || user) return null
  const state = location.state as JoinState | null
  return <JoinFlow initialEmail={state?.joinEmail ?? ''} returnTo={state?.returnTo} />
}

/** Email → its code → a password → about you → what draws your eye. */
type Step = 'account' | 'sign-in' | 'code' | 'password' | 'profile' | 'interests'
type Via = 'email' | 'apple' | 'google'

const providerNames: Record<Via, string> = { email: 'email', apple: 'Apple', google: 'Google' }

interface JoinFlowProps {
  initialEmail: string
  /** Where a new or returning member goes next; by default they stay on the page. */
  returnTo: string | undefined
}

function JoinFlow({ initialEmail, returnTo }: JoinFlowProps) {
  const { auth, signIn } = useSession()
  const { destination, setDestination } = useShipping()
  const navigate = useNavigate()
  const location = useLocation()

  const [step, setStep] = useState<Step>('account')
  const [email, setEmail] = useState(initialEmail)
  const [via, setVia] = useState<Via>('email')
  /** The new account once it exists; the header switches to it when the flow ends. */
  const [member, setMember] = useState<SessionUser | null>(null)
  const [error, setError] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)

  const params = new URLSearchParams(location.search)
  params.delete(JOIN_PARAM)
  const page = `${location.pathname}${params.size ? `?${params.toString()}` : ''}`

  /** Leaves the flow; an account already created stays signed in. */
  function close(welcome?: WelcomeState) {
    if (member) signIn(member)
    navigate((member && returnTo) || page, {
      replace: true,
      preventScrollReset: true,
      state: welcome ? { welcome } : null,
    })
  }

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(caught instanceof AuthError ? caught : new AuthError('invalid', 'Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  const sendCode = () =>
    run(async () => {
      await auth.startSignUp(email)
      setStep('code')
    })

  const signInInstead = (password: string) =>
    run(async () => {
      signIn(await auth.signIn(email, password))
      navigate(returnTo ?? page, { replace: true, preventScrollReset: true })
    })

  const confirm = (code: string) =>
    run(async () => {
      setMember(await auth.confirmEmail(code))
      setStep('password')
    })

  const choosePassword = (password: string) =>
    run(async () => {
      await auth.setPassword(password)
      setStep('profile')
    })

  const joinWith = auth.socialSignIn
    ? (provider: 'apple' | 'google') =>
        run(async () => {
          const signedIn = await auth.socialSignIn?.(provider)
          if (!signedIn) return
          setMember(signedIn)
          setEmail(signedIn.email)
          setVia(provider)
          setStep('profile')
        })
    : null

  const saveProfile = (profile: Profile) =>
    run(async () => {
      setDestination(profile.shoppingFrom)
      setMember(await auth.saveProfile(profile))
      setStep('interests')
    })

  const finish = (choices: JoinChoices) =>
    run(async () => {
      await auth.finishSignUp(choices)
      close({ firstName: member?.firstName ?? '', shoppingFrom: destination })
    })

  // Joining with Apple or Google skips the code and password: three steps instead of five.
  const total = via === 'email' ? 5 : 3
  const numberOf: Record<Step, number> = {
    account: 1,
    'sign-in': 1,
    code: 2,
    password: 3,
    profile: total - 1,
    interests: total,
  }
  const titles: Record<Step, string> = {
    account: error?.code === 'email_taken' ? 'Welcome back?' : 'Join Samwab',
    'sign-in': 'Welcome back',
    code: 'Check your email',
    password: 'Create a password',
    profile: 'What should we call you?',
    interests: 'What draws your eye?',
  }

  return (
    <JoinPanel
      title={titles[step]}
      step={step === 'sign-in' ? undefined : { current: numberOf[step], total }}
      branded={step === 'account' || step === 'sign-in'}
      onClose={() => close()}
    >
      {step === 'account' && (
        <AccountStep
          email={email}
          onEmailChange={(value) => {
            setEmail(value)
            if (error?.field === 'email') setError(null)
          }}
          error={error}
          busy={busy}
          onSubmit={sendCode}
          onSignInInstead={() => {
            setError(null)
            setStep('sign-in')
          }}
          onSocial={joinWith}
          signInLink={
            <Link
              to={routes.signIn}
              state={{ from: returnTo ?? page, membersOnly: Boolean(returnTo) }}
              className="text-ink underline"
            >
              Sign in
            </Link>
          }
        />
      )}
      {step === 'sign-in' && (
        <SignInStep
          email={email}
          error={error}
          busy={busy}
          onSubmit={signInInstead}
          onBack={() => {
            setError(null)
            setStep('account')
          }}
        />
      )}
      {step === 'code' && (
        <CodeStep
          email={email}
          error={error}
          busy={busy}
          onSubmit={confirm}
          onResend={() => void run(() => auth.resendCode())}
        />
      )}
      {step === 'password' && (
        <PasswordStep email={email} error={error} busy={busy} onSubmit={choosePassword} />
      )}
      {step === 'profile' && (
        <ProfileStep
          initial={{
            firstName: via === 'email' ? '' : (member?.firstName ?? ''),
            lastName: via === 'email' ? '' : (member?.name.split(' ').slice(1).join(' ') ?? ''),
            shoppingFrom: destination,
          }}
          socialEmail={via === 'email' ? undefined : { provider: providerNames[via], email }}
          busy={busy}
          error={error?.message ?? null}
          onSubmit={saveProfile}
        />
      )}
      {step === 'interests' && (
        <InterestsStep busy={busy} error={error?.message ?? null} onSubmit={finish} />
      )}
    </JoinPanel>
  )
}
