import { useState } from 'react'
import { Button } from '@/shared/ui'
import { formatSince } from '../lib/format'
import { profileService } from '../model/profileService'
import type { NewSignIn, SignedInDevice } from '../model/types'

interface Props {
  signIn: NewSignIn
  devices: readonly SignedInDevice[]
  /** She said it was her: the question goes. */
  onConfirmed: () => void
  /** She said it wasn't: the other devices are signed out (the list needs refreshing). */
  onSignedOut: () => void
  /** Open the "Change password" step. */
  onChangePassword: () => void
}

/**
 * E61/F29: the question the sign-in alert email asks, on the page its button opens. A sign-in
 * from a device new to her account, in the last 7 days, until she answers.
 */
export function WasThisYou({ signIn, devices, onConfirmed, onSignedOut, onChangePassword }: Props) {
  const [busy, setBusy] = useState<'yes' | 'no' | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  const [failed, setFailed] = useState(false)

  async function itWasMe() {
    setBusy('yes')
    setFailed(false)
    try {
      await profileService().confirmNewSignIn()
      onConfirmed()
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  async function itWasntMe() {
    setBusy('no')
    setFailed(false)
    try {
      const others = devices.filter((device) => !device.current).map((device) => device.id)
      if (others.length > 0) await profileService().signOutDevices(others)
      setSignedOut(true)
      onSignedOut()
    } catch {
      setFailed(true)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section
      aria-labelledby="was-this-you"
      className="mt-6 border-l-2 border-gold-deep bg-white px-5 py-5 md:mt-4 md:px-6"
    >
      {signedOut ? (
        <>
          <h2 id="was-this-you" className="font-serif text-[26px] leading-tight md:text-xl">
            Every other device is signed out.
          </h2>
          <p className="mt-2 max-w-[60ch] text-[16px] text-ink/80 md:text-[13px]">
            Now change your password, so whoever it was can’t sign in again.
          </p>
          <Button className="mt-4 h-11 px-5 md:h-10" onClick={onChangePassword}>
            Change password
          </Button>
        </>
      ) : (
        <>
          <h2 id="was-this-you" className="font-serif text-[26px] leading-tight md:text-xl">
            Was this you?
          </h2>
          <p className="mt-2 max-w-[60ch] text-[16px] text-ink/80 md:text-[13px]">
            Your account was signed in from a new device: {signIn.device}, {formatSince(signIn.at)}.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              className="h-11 px-5 md:h-10"
              disabled={busy !== null}
              onClick={() => void itWasMe()}
            >
              {busy === 'yes' ? 'Saving…' : 'Yes, it was me'}
            </Button>
            <Button
              variant="outline"
              className="h-11 px-5 md:h-10"
              disabled={busy !== null}
              onClick={() => void itWasntMe()}
            >
              {busy === 'no' ? 'Signing out…' : 'No, sign out other devices'}
            </Button>
          </div>
        </>
      )}
      {failed && (
        <p role="alert" className="mt-3 text-[14px] text-danger md:text-[12px]">
          That didn’t go through. Check your connection and try again.
        </p>
      )}
    </section>
  )
}
