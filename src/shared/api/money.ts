/** Money as the API sends it: an amount in cents and an ISO currency code. */
export interface Money {
  amount: number
  currency: string
}

/** Cents → whole units, the way the app's prices are kept (12_500_00 → 12_500). */
export function fromMoney(money: Money): number {
  return money.amount / 100
}

/** Whole units → cents, for filters such as price_max. */
export function toCents(amount: number): number {
  return Math.round(amount * 100)
}
