import { useCallback, useState } from 'react'
import { AuthError } from '../model/authService'

/**
 * Runs one account call at a time, keeping its refusal for the form to show.
 * `run` resolves to the call's result, or `undefined` when it was refused.
 */
export function useAuthAction() {
  const [error, setError] = useState<AuthError | null>(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback(async <T>(action: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true)
    setError(null)
    try {
      return await action()
    } catch (caught) {
      setError(caught instanceof AuthError ? caught : new AuthError('invalid', 'Please try again.'))
      return undefined
    } finally {
      setBusy(false)
    }
  }, [])

  return { error, setError, busy, run }
}
