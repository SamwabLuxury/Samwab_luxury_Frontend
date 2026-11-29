import { findDropOf, formatDropLabel } from '@/features/drops'
import { demoProducts, type Product } from '@/features/catalog'

/** Passports closed after a piece failed our checks. Placeholder until the records API exists. */
const closedPassports = [{ number: '0038 22', closedOn: '12 Oct 2026' }] as const

export type PassportLookup =
  | { kind: 'verified'; product: Product; number: string }
  | { kind: 'sold'; product: Product; number: string; soldIn: string }
  | { kind: 'closed'; number: string; closedOn: string }
  | { kind: 'not-found'; number: string }

const digits = (value: string) => value.replace(/\D/g, '')

/** Formats typed input as a passport number, e.g. "004217" → "0042 17". */
export function formatPassportNumber(value: string): string {
  const d = digits(value)
  return d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4, 6)}` : d
}

/** What a passport number leads to. Matching ignores spaces and punctuation. */
export function lookupPassport(input: string): PassportLookup {
  const number = formatPassportNumber(input)
  const wanted = digits(input)

  const closed = closedPassports.find((passport) => digits(passport.number) === wanted)
  if (closed) return { kind: 'closed', number, closedOn: closed.closedOn }

  const product = demoProducts.find((candidate) => digits(candidate.passportNumber) === wanted)
  if (!product) return { kind: 'not-found', number }

  if (product.status === 'sold') {
    const drop = findDropOf(product.id)
    return {
      kind: 'sold',
      product,
      number,
      soldIn: drop ? formatDropLabel(drop) : product.provenance,
    }
  }
  return { kind: 'verified', product, number }
}
