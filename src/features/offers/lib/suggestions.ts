/**
 * The three amounts the offer panel suggests (Figma 03 · Make an offer): from recent sales when
 * the piece has them, else 5%, 10% and 15% off. Always under the price and from the smallest
 * offer the seller will see. Whole dollars, rounded down to $100 (to $10 under $1,000).
 */
export interface Suggestion {
  amount: number
  label: string
}

function roundDown(amount: number) {
  const step = amount >= 1000 ? 100 : 10
  return Math.floor(amount / step) * step
}

export function suggestedOffers(
  price: number,
  minimum: number,
  recent: { low: number; high: number } | null,
): Suggestion[] {
  const hasSales = recent !== null && recent.low < price
  const candidates: Suggestion[] = hasSales
    ? [
        { amount: roundDown(price * 0.98), label: 'Closest to the price' },
        { amount: roundDown((recent.low + recent.high) / 2), label: 'Middle of recent sales' },
        { amount: roundDown(recent.low), label: 'Lowest recent sale' },
      ]
    : [
        { amount: roundDown(price * 0.95), label: '5% off' },
        { amount: roundDown(price * 0.9), label: '10% off' },
        { amount: roundDown(price * 0.85), label: '15% off' },
      ]
  const seen = new Set<number>()
  return candidates.filter(({ amount }) => {
    const ok = amount < price && amount >= minimum && !seen.has(amount)
    seen.add(amount)
    return ok
  })
}
