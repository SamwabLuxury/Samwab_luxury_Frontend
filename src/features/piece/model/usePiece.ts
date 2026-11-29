import { useMemo } from 'react'
import {
  findProduct,
  getListing,
  getPieceRecord,
  products,
  toProduct,
  type PieceRecord,
  type Product,
} from '@/features/catalog'
import { findDropOf } from '@/features/drops'
import { isApiError, useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import { toPieceDetails } from '../api/mapListingDetail'
import { getPieceDetails } from '../data/pieceDetails.mock'
import type { PieceDetails } from '../types'

export interface LoadedPiece {
  product: Product
  details: PieceDetails
  /** Passport and custody record; null until the API serves passports for listings. */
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
    const product = findProduct(pieceId)
    if (!product) return { status: 'not-found' }
    return {
      status: 'ready',
      product,
      details: getPieceDetails(product),
      // No passport yet means no record to show.
      record: product.passported === false ? null : getPieceRecord(product),
      related: (findDropOf(product.id)?.pieces ?? products)
        .filter((piece) => piece.id !== product.id && piece.status === 'available')
        .slice(0, RELATED_COUNT),
    }
  }, [pieceId])
}

function useApiPiece(pieceId: string): PieceResult {
  const listing = useQuery(`listing:${pieceId}`, (signal) => getListing(pieceId, signal))
  return useMemo(() => {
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
      record: null,
      related: [],
    }
  }, [listing])
}

/** A piece and everything its page shows, from the placeholder catalog or the API. */
export const usePiece = env.dataSource === 'api' ? useApiPiece : useMockPiece
