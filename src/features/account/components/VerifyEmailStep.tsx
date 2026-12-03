import { CodeStep } from '../auth/CodeStep'
import { useAuthAction } from '../auth/useAuthAction'
import { useSession } from '../model/useSession'

/**
 * "Check your email" for a member who chose "Verify later": paying needs a verified email
 * (otherwise 422 email_not_verified). Signs the verified member back in when the code is right.
 */
export function VerifyEmailStep({ onVerified }: { onVerified?: () => void }) {
  const { user, auth, signIn } = useSession()
  const { error, busy, run } = useAuthAction()
  if (!user) return null

  return (
    <div>
      <p className="text-[11px] text-ink">
        Verify your email before you pay. Enter the 6-digit code we sent to {user.email}.
      </p>
      <CodeStep
        error={error}
        busy={busy}
        submitLabel="Verify email"
        onSubmit={(code) =>
          void run(async () => {
            signIn(await auth.verifyEmail(code))
            onVerified?.()
          })
        }
        onResend={async () => (await run(() => auth.resendCode())) ?? undefined}
      />
    </div>
  )
}
