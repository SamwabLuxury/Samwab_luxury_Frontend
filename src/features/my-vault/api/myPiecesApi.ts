/**
 * The pieces she bought and still has (build E33): GET /api/v1/me/pieces/, newest first. A piece is
 * listed once its order is paid; unpaid, cancelled and refunded pieces are not.
 */
import type { PieceDto } from '@/features/catalog'
import { fetchUpTo, type Money } from '@/shared/api'

export type PieceWhere = 'in_vault' | 'with_courier' | 'delivered'

export type PieceNextStep =
  'book_courier' | 'courier_booked' | 'book_collection' | 'collection_booked' | 'none'

export interface MyPieceDto {
  /** The same piece as on the piece page (shortened: no category or lot record, perhaps). */
  piece: Pick<PieceDto, 'id' | 'title' | 'verification_status' | 'passport_number'> &
    Partial<
      Omit<PieceDto, 'id' | 'title' | 'brand' | 'verification_status' | 'passport_number'>
    > & {
      brand: { name: string; slug: string }
    }
  order_id: string
  order_number: string
  listing_id: string
  /** What she paid for it, before tax. */
  price: Money
  /** When the order was paid. */
  bought_at: string
  where: PieceWhere
  /** The same in words: show as written. */
  where_label: string
  next_step: PieceNextStep
}

/** Every piece she owns (up to 200, in pages of 100). */
export async function listMyPieces(signal?: AbortSignal): Promise<MyPieceDto[]> {
  const { items } = await fetchUpTo<MyPieceDto>('/api/v1/me/pieces/', {}, 200, signal)
  return items
}
