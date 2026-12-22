import { useEffect, useState } from 'react'
import { getListing, toProduct, type Product } from '@/features/catalog'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

/**
 * F34 (E68): while another buyer's checkout holds the piece, when it comes back on sale. When
 * that time comes the page asks the API once (not every few seconds: the database sleeps when
 * nobody uses it, and that keeps it cheap): back on sale, held again, or sold.
 */
export function useHold(product: Product) {
  // What the page last learnt; a new page load of the piece starts again from its data.
  const [learnt, setLearnt] = useState<{
    from: string | null
    until: string | null
    sold: boolean
  }>({ from: product.reservedUntil ?? null, until: product.reservedUntil ?? null, sold: false })
  const source = product.reservedUntil ?? null
  const current = learnt.from === source ? learnt : { from: source, until: source, sold: false }
  if (current !== learnt) setLearnt(current)
  const until = current.until

  useEffect(() => {
    if (!until) return
    const wait = Math.max(0, new Date(until).getTime() - Date.now()) + 1500
    let cancelled = false
    const done = (next: { until: string | null; sold?: boolean }) => {
      if (!cancelled)
        setLearnt((was) => ({ ...was, until: next.until, sold: next.sold ?? was.sold }))
    }
    const timer = window.setTimeout(() => {
      if (!live) return done({ until: null })
      getListing(product.id)
        .then((dto) => {
          const fresh = toProduct(dto)
          const again =
            fresh.reservedUntil && new Date(fresh.reservedUntil).getTime() > Date.now()
              ? fresh.reservedUntil
              : null
          done({ until: again, sold: fresh.status === 'sold' })
        })
        // The next try to buy says if it is still held.
        .catch(() => done({ until: null }))
    }, wait)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [until, product.id])

  return { heldUntil: until, soldMeanwhile: current.sold }
}
