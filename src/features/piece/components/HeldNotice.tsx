import { useEffect, useState } from 'react'

function clock(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function left(iso: string) {
  const seconds = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/**
 * F34 (E68, the lead, 22 Dec): someone else has started paying for the piece. It says when it
 * comes back on sale if they don't finish, with a countdown; the page re-checks once then.
 */
export function HeldNotice({ until }: { until: string }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => tick((count) => count + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div role="status" className="mt-4 rounded-[2px] bg-sand/80 p-4">
      <p className="text-[14px] text-ink md:text-[13px]">Someone is paying for this now.</p>
      <p className="mt-1 text-[13px] text-ink/80 md:text-[12px]">
        If they don’t finish by {clock(until)}, it goes back on sale and you can buy it.
      </p>
      <p className="mt-2 font-mono text-[13px] text-ink md:text-[12px]" aria-hidden>
        Back in {left(until)}
      </p>
    </div>
  )
}
