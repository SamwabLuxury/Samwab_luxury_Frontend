import { useMemo } from 'react'
import {
  findProduct,
  getPassport,
  getPieceRecord,
  passportToProduct,
  toPieceRecord,
  type PieceRecord,
  type Product,
} from '@/features/catalog'
import { useQuery } from '@/shared/api'
import { env } from '@/shared/config'

export type PassportRecordState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; product: Product; record: PieceRecord }

function useMockRecord(pieceId: string): PassportRecordState {
  return useMemo<PassportRecordState>(() => {
    const product = findProduct(pieceId)
    return product
      ? { status: 'ready', product, record: getPieceRecord(product) }
      : { status: 'not-found' }
  }, [pieceId])
}

/** With the API, the record's address carries the passport's public code. */
function useApiRecord(code: string): PassportRecordState {
  const passport = useQuery(`passport-record:${code.toLowerCase()}`, (signal) =>
    getPassport(code, signal),
  )
  return useMemo<PassportRecordState>(() => {
    if (passport.status === 'error') return { status: 'error', retry: passport.retry }
    if (passport.status === 'loading') return { status: 'loading' }
    if (!passport.data) return { status: 'not-found' }
    return {
      status: 'ready',
      product: passportToProduct(passport.data),
      record: toPieceRecord(passport.data),
    }
  }, [passport])
}

/** One passport's record: the placeholder record by piece id, or the API's by passport code. */
export const usePassportRecord = env.dataSource === 'api' ? useApiRecord : useMockRecord
