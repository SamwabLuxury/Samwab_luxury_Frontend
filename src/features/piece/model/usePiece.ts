import { useMemo } from 'react'
import {
  findProduct,
  getListing,
  getPassport,
  getPieceRecord,
  products,
  toPieceRecord,
  toProduct,
  type PieceRecord,
  type Product,
} from '@/features/catalog'
import { findDropOf, withHousePhoto } from '@/features/drops'
import { isApiError, useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import { toPieceDetails } from '../api/mapListingDetail'
import { getPieceDetails } from '../data/pieceDetails.mock'
import type { PieceDetails } from '../types'

export interface LoadedPiece {
  product: Product
  details: PieceDetails
  /** Passport and custody record; null while the piece has no passport yet. */
  record: PieceRecord | null
  /** Other pieces to show under it: its drop's lots, or more from the vault. */
  related: readonly Product[]
}

const RELATED_COUNT = 4

export type PieceResult =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; error: unknown; retry: () => void }
  | ({ status: 'ready' } & LoadedPiece)

function useMockPiece(pieceId: string): PieceResult {
  return useMemo(() => {
    const found = findProduct(pieceId)
    if (!found) return { status: 'not-found' }
    const product = withHousePhoto(found)
    return {
      status: 'ready',
      product,
      details: getPieceDetails(product),
      record: getPieceRecord(product),
      related: (findDropOf(product.id)?.pieces ?? products)
        .filter((piece) => piece.id !== product.id && piece.status === 'available')
        .slice(0, RELATED_COUNT),
    }
  }, [pieceId])
}

function useApiPiece(pieceId: string): PieceResult {
  // In development the home page stands in placeholder drops while the API has none (see
  // useDrops); their pieces open from the placeholder catalog instead of a 404.
  const isPlaceholder = env.isDev && findProduct(pieceId) !== undefined
  const placeholder = useMockPiece(pieceId)
  const listing = useQuery(isPlaceholder ? null : `listing:${pieceId}`, (signal) =>
    getListing(pieceId, signal),
  )
  // Its passport (who checked it, condition, custody), once the listing names its code.
  const passportCode = listing.data?.piece.passport_code ?? null
  const passport = useQuery(
    passportCode ? `passport-record:${passportCode.toLowerCase()}` : null,
    (signal) => getPassport(passportCode ?? '', signal),
  )
  return useMemo(() => {
    if (isPlaceholder) return placeholder
    if (listing.status === 'error') {
      return isApiError(listing.error, 'not_found')
        ? { status: 'not-found' }
        : { status: 'error', error: listing.error, retry: listing.retry }
    }
    if (listing.status === 'loading') return { status: 'loading' }
    const product = toProduct(listing.data)
    return {
      status: 'ready',
      product,
      details: toPieceDetails(listing.data, product),
      record: passport.data ? toPieceRecord(passport.data) : null,
      related: [],
    }
  }, [listing, passport.data, isPlaceholder, placeholder])
}

/** A piece and everything its page shows, from the placeholder catalog or the API. */
export const usePiece = env.dataSource === 'api' ? useApiPiece : useMockPiece
