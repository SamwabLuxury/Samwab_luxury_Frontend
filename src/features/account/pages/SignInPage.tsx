import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { routes } from '@/shared/config'
import { Button, buttonStyles, Field, PasswordInput, TextButton, TextInput } from '@/shared/ui'
import { AuthFrame } from '../components/AuthFrame'
import { SocialButtons } from '../components/SocialButtons'
import { joinLink } from '../join/joinLink'
import { AuthError } from '../model/authService'
import { useSession } from '../model/useSession'

/** Email and password sign-in, with a way into "Join Samwab" for new members. */
export function SignInPage() {
  const { user, signIn, auth } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state as { from?: string; membersOnly?: boolean } | null
  const returnTo = state?.from ?? routes.home

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={returnTo} replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      signIn(await auth.signIn(email, password))
      navigate(returnTo, { replace: true })
    } catch (caught) {
      setError(caught instanceof AuthError ? caught : new AuthError('invalid', 'Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  async function social(provider: 'apple' | 'google') {
    if (!auth.socialSignIn) return
    signIn(await auth.socialSignIn(provider))
    navigate(returnTo, { replace: true })
  }

  // "Join" opens over the page she came from; a members-only page would send her back here, so it
  // opens over the shop and takes her there afterwards.
  const join = state?.membersOnly
    ? joinLink(routes.shop, email, returnTo)
    : joinLink(returnTo, email)

  if (error?.code === 'no_account') {
    return (
      <AuthFrame>
        <h1 className="font-serif text-3xl font-normal">We couldn’t find that account</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          There’s no Samwab account for {email} yet. You can create one with this email in about a
          minute.
        </p>
        <Link
          to={join.to}
          state={join.state}
          className={buttonStyles({ className: 'mt-6 h-11 w-full' })}
        >
          Create an account with this email
        </Link>
        <Button
          variant="outline"
          className="mt-2.5 h-11 w-full"
          onClick={() => {
            setError(null)
            setEmail('')
            setPassword('')
          }}
        >
          Try a different email
        </Button>
        <p className="mt-5 text-[10px] text-muted">
          Signed up with Apple or Google before? Use the same button you used then.
        </p>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame>
      <h1 className="font-serif text-3xl font-normal">Sign in</h1>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        One account to buy, sell and bid, with every order and passport in one place.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
        <Field label="Email" error={error?.field === 'email' ? error.message : undefined}>
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Field label="Password" error={error?.field === 'password' ? error.message : undefined}>
          <PasswordInput
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {error && !error.field && (
          <p role="alert" className="text-[11px] text-danger">
            {error.message}
          </p>
        )}
        <Button type="submit" disabled={busy || !email || !password} className="h-11 w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      {auth.socialSignIn && <SocialButtons onChoose={(provider) => void social(provider)} />}

      <p className="mt-5 flex flex-wrap gap-x-1 text-[11px] text-muted">
        New to Samwab?
        <TextButton onClick={() => navigate(join.to, { state: join.state })}>
          Create an account
        </TextButton>
      </p>
    </AuthFrame>
  )
}
