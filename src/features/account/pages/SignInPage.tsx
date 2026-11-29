import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { routes } from '@/shared/config'
import { AppleLogo, Button, CodeInput, Field, GoogleLogo, TextButton, TextInput } from '@/shared/ui'
import { AuthFrame } from '../components/AuthFrame'
import { demoUser } from '../data/session.mock'
import { useSession } from '../model/useSession'

const CODE_LENGTH = 6

/**
 * Passwordless sign-in: email, then a 6-digit code.
 * Placeholder until authentication exists: any complete code signs in the demo member.
 */
export function SignInPage() {
  const { user, signIn } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const returnTo = (location.state as { from?: string } | null)?.from ?? routes.home

  const [step, setStep] = useState<'email' | 'code'>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')

  if (user) return <Navigate to={returnTo} replace />

  function finish() {
    signIn(email ? { ...demoUser, email } : demoUser)
    navigate(returnTo, { replace: true })
  }

  function submitEmail(event: FormEvent) {
    event.preventDefault()
    setStep('code')
  }

  function submitCode(event: FormEvent) {
    event.preventDefault()
    if (code.length === CODE_LENGTH) finish()
  }

  if (step === 'code') {
    return (
      <AuthFrame>
        <h1 className="font-serif text-3xl font-normal">Check your email</h1>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          We sent a {CODE_LENGTH}-digit code to {email}. It works for 10 minutes.
        </p>
        <form onSubmit={submitCode} className="mt-6">
          <CodeInput length={CODE_LENGTH} value={code} onChange={setCode} />
          <Button type="submit" disabled={code.length < CODE_LENGTH} className="mt-5 h-11 w-full">
            Continue
          </Button>
        </form>
        <p className="mt-4 flex flex-wrap gap-x-1 text-[11px] text-muted">
          Didn’t arrive?
          <TextButton onClick={() => setCode('')}>Send a new code</TextButton>·
          <TextButton
            onClick={() => {
              setCode('')
              setStep('email')
            }}
          >
            Use a different email
          </TextButton>
        </p>
      </AuthFrame>
    )
  }

  return (
    <AuthFrame>
      <h1 className="font-serif text-3xl font-normal">Sign in or create an account</h1>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        One account to buy, sell and bid. You start as a buyer; selling and bidding are switched on
        when you need them.
      </p>

      <form onSubmit={submitEmail} className="mt-6">
        <Field label="Email">
          <TextInput
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>
        <Button type="submit" className="mt-4 h-11 w-full">
          Continue
        </Button>
      </form>
      <p className="mt-3 text-[10px] text-muted">
        We email you a {CODE_LENGTH}-digit code. No password to remember; add one later in Settings
        if you like.
      </p>

      <div className="my-5 flex items-center gap-3 text-[10px] text-muted">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="space-y-2.5">
        <Button variant="outline" className="h-11 w-full gap-2.5" onClick={finish}>
          <AppleLogo />
          Continue with Apple
        </Button>
        <Button variant="outline" className="h-11 w-full gap-2.5" onClick={finish}>
          <GoogleLogo />
          Continue with Google
        </Button>
      </div>
      <p className="mt-5 text-[10px] text-muted">
        By continuing you agree to our Terms and Privacy notice.
      </p>
    </AuthFrame>
  )
}
