import { useCallback, useEffect, useState } from 'react'

/**
 * Seconds left before something may happen again, e.g. "Send a new code in 0:42".
 * Starts counting at once; `restart` begins a new wait, of the given length if the server named one.
 */
export function useCooldown(seconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + seconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const left = Math.max(0, Math.ceil((endsAt - now) / 1000))

  useEffect(() => {
    if (left === 0) return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [left])

  const restart = useCallback(
    (wait: number = seconds) => {
      const start = Date.now()
      setNow(start)
      setEndsAt(start + wait * 1000)
    },
    [seconds],
  )

  const label = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
  return { left, label, restart }
}
