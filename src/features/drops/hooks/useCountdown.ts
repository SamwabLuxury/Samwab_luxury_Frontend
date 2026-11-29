import { useEffect, useState } from 'react'
import { getCountdownParts, type CountdownParts } from '../lib/countdown'

/** Live countdown to `target`, refreshed every second. */
export function useCountdown(target: Date): CountdownParts {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  return getCountdownParts(target, now)
}
