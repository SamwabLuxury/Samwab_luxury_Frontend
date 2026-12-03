import { useMemo } from 'react'
import {
  getPassport,
  getPieceRecord,
  listListings,
  passportPhotos,
  passportToProduct,
  toPieceRecord,
  toProduct,
  type PieceRecord,
  type Product,
} from '@/features/catalog'
import { useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import type { MediaAsset } from '@/shared/ui'
import { formatPassportNumber, lookupPassport } from '../data/passports'

/** What a typed number, a code or a scanned QR link leads to. */
export type PassportResult =
  | {
      kind: 'verified'
      product: Product
      number: string
      record: PieceRecord
      /** The piece as it's for sale now, if it is (with its price). */
      forSale: Product | null
      /** The passport's photographs, when the API has them. */
      photos?: readonly { asset: MediaAsset; caption: string }[]
    }
  | { kind: 'sold'; product: Product; number: string; soldIn: string }
  | { kind: 'closed'; number: string; closedOn: string }
  | { kind: 'not-found'; number: string }

export type PassportLookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; result: PassportResult }

/** Every piece for sale, to look a number up in (the API looks passports up by code only). */
const SHOP_LIMIT = 1_000

const digits = (value: string) => value.replace(/\D/g, '')

/**
 * Reads what was typed or scanned: a printed number ("0042 17"), a passport code
 * ("9WNRDHR2T3"), or a QR link that ends in the code.
 */
export function parsePassportQuery(input: string): { kind: 'number' | 'code'; value: string } {
  const trimmed = input.trim()
  const lastPart =
    trimmed
      .split(/[/?=#]/)
      .filter(Boolean)
      .at(-1) ?? trimmed
  return /[a-z]/i.test(lastPart)
    ? { kind: 'code', value: lastPart }
    : { kind: 'number', value: digits(trimmed) }
}

async function lookUp(query: string, signal: AbortSignal): Promise<PassportResult> {
  const parsed = parsePassportQuery(query)
  const shop = await listListings({}, SHOP_LIMIT, signal)
  const listing = shop.items.find((item) =>
    parsed.kind === 'code'
      ? item.piece.passport_code?.toLowerCase() === parsed.value.toLowerCase()
      : digits(item.piece.passport_number ?? '') === parsed.value,
  )
  const code = parsed.kind === 'code' ? parsed.value : listing?.piece.passport_code
  const shown = parsed.kind === 'code' ? parsed.value.toUpperCase() : formatPassportNumber(query)
  if (!code) return { kind: 'not-found', number: shown }

  const passport = await getPassport(code, signal)
  if (!passport) return { kind: 'not-found', number: shown }
  return {
    kind: 'verified',
    product: passportToProduct(passport),
    number: passport.printed_number,
    record: toPieceRecord(passport),
    forSale: listing ? toProduct(listing) : null,
    photos: passportPhotos(passport),
  }
}

function useMockLookup(query: string): PassportLookupState {
  return useMemo<PassportLookupState>(() => {
    if (!query) return { status: 'idle' }
    const found = lookupPassport(query)
    if (found.kind !== 'verified') return { status: 'ready', result: found }
    return {
      status: 'ready',
      result: {
        ...found,
        record: getPieceRecord(found.product),
        forSale: found.product.status === 'available' ? found.product : null,
      },
    }
  }, [query])
}

function useApiLookup(query: string): PassportLookupState {
  const lookup = useQuery(query ? `passport:${query.trim().toLowerCase()}` : null, (signal) =>
    lookUp(query, signal),
  )
  return useMemo<PassportLookupState>(() => {
    if (!query) return { status: 'idle' }
    if (lookup.status === 'error') return { status: 'error', retry: lookup.retry }
    if (lookup.status === 'loading') return { status: 'loading' }
    return { status: 'ready', result: lookup.data }
  }, [query, lookup])
}

/** Looks a passport up from the placeholder records or the Samwab API. */
export const usePassportLookup = env.dataSource === 'api' ? useApiLookup : useMockLookup
