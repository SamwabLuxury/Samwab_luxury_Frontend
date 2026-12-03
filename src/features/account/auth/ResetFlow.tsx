import { useState, type FormEvent } from 'react'
import { Button, Field, TextButton, TextInput } from '@/shared/ui'
import type { SessionUser } from '../data/session.mock'
import { useSession } from '../model/useSession'
import type { AccountMode } from './accountLink'
import type { AccountToast } from './AccountToast'
import { AuthPanel } from './AuthPanel'
import { CodeStep } from './CodeStep'
import { NewPasswordStep } from './NewPasswordStep'
import { useAuthAction } from './useAuthAction'

interface ResetFlowProps {
  initialEmail: string
  onReset: (member: SessionUser, toast: AccountToast) => void
  onSwitch: (mode: AccountMode, email: string) => void
  onClose: () => void
}

type Step = 'email' | 'code' | 'password'
const stepNumbers: Record<Step, number> = { email: 1, code: 2, password: 3 }

/** "Forgot password?": the email, the code sent to it, then a new password, and she's signed in. */
export function ResetFlow({ initialEmail, onReset, onSwitch, onClose }: ResetFlowProps) {
  const { auth } = useSession()
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState(initialEmail)
  const [code, setCode] = useState('')
  const { error, busy, run } = useAuthAction()
  const panel = { step: { current: stepNumbers[step], total: 3 }, onClose }

  const backToSignIn = (
    <TextButton className="text-[10px]" onClick={() => onSwitch('sign-in', email)}>
      Back to sign in
    </TextButton>
  )

  function submitEmail(event: FormEvent) {
    event.preventDefault()
    void run(async () => {
      await auth.requestPasswordReset(email)
      setStep('code')
    })
  }

  if (step === 'code') {
    return (
      <AuthPanel
        {...panel}
        title="Check your email"
        subtitle={`If there’s an account for ${email}, we’ve sent a 6-digit code. It works for 10 minutes.`}
      >
        <CodeStep
          error={error}
          busy={busy}
          submitLabel="Continue"
          onSubmit={(entered) =>
            void run(async () => {
              await auth.checkResetCode(entered)
              setCode(entered)
              setStep('password')
            })
          }
          onResend={() => run(() => auth.requestPasswordReset(email))}
          footer={backToSignIn}
        />
      </AuthPanel>
    )
  }

  if (step === 'password') {
    return (
      <AuthPanel
        {...panel}
        title="Choose a new password"
        subtitle="You’ll use it the next time you sign in."
      >
        <NewPasswordStep
          email={email}
          error={error}
          busy={busy}
          submitLabel="Save new password"
          onSubmit={(password) =>
            void run(async () => {
              onReset(await auth.resetPassword(code, password), {
                title: 'Password changed.',
                body: 'You’re signed in.',
              })
            })
          }
        />
      </AuthPanel>
    )
  }

  return (
    <AuthPanel
      {...panel}
      title="Reset your password"
      subtitle="Enter the email you signed up with. We’ll send a 6-digit code to reset your password."
    >
      <form onSubmit={submitEmail} className="mt-5 space-y-3.5" noValidate>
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
        {error && (
          <p role="alert" className="text-[11px] text-danger">
            {error.message}
          </p>
        )}
        <Button type="submit" disabled={busy || !email} className="h-10 w-full">
          {busy ? 'Sending…' : 'Send code'}
        </Button>
      </form>
      <p className="mt-4">{backToSignIn}</p>
    </AuthPanel>
  )
}
