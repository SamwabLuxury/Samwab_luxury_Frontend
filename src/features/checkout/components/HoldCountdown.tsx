import { useEffect, useState } from 'react'
import { formatCountdown, secondsUntil } from '../lib/countdown'

/** Ticks down to the end of the pieces' hold (the order's `pay_by`). */
export function HoldCountdown({ until, onExpired }: { until: string; onExpired?: () => void }) {
  const [left, setLeft] = useState(() => secondsUntil(until))

  useEffect(() => {
    const timer = window.setInterval(() => {
      const next = secondsUntil(until)
      setLeft(next)
      if (next === 0) {
        window.clearInterval(timer)
        onExpired?.()
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [until, onExpired])

  return (
    <time dateTime={until} className="font-mono">
      {formatCountdown(left)}
    </time>
  )
}
