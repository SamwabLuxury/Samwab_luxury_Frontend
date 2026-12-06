import { useSession } from '@/features/account'
import { toGrade, toMediaAsset, type Grade } from '@/features/catalog'
import { fromMoney, useQuery } from '@/shared/api'
import { env } from '@/shared/config'
import type { MediaAsset } from '@/shared/ui'
import {
  listMyPieces,
  type MyPieceDto,
  type PieceNextStep,
  type PieceWhere,
} from '../api/myPiecesApi'
import { samplePieces } from '../data/myPieces.mock'

/** A piece she owns, as My Vault shows it. */
export interface MyPiece {
  id: string
  title: string
  brand: string
  /** Only when the piece has been graded. */
  grade: Grade | null
  /** Only once it has a passport. */
  passportNumber: string | null
  /** "Vault 1 · shelf 14-B"; null when it isn't in the vault. */
  vaultLocation: string | null
  image: MediaAsset
  orderId: string
  orderNumber: string
  /** What she paid, before tax. */
  price: number
  /** When the order was paid (ISO timestamp). */
  boughtAt: string
  where: PieceWhere
  /** Where it is, in the API's words. */
  whereLabel: string
  nextStep: PieceNextStep
}

const NO_PHOTO: MediaAsset = { src: '', alt: '', tone: 'stone' }

export function toMyPiece(dto: MyPieceDto): MyPiece {
  const { piece } = dto
  const photo = (piece.media ?? []).find((media) => !media.kind || media.kind === 'listing')
  return {
    id: piece.id,
    title: piece.title,
    brand: piece.brand.name,
    grade: piece.condition_grade ? toGrade(piece.condition_grade) : null,
    passportNumber: piece.passport_number,
    vaultLocation: piece.vault_location ?? null,
    image: photo ? toMediaAsset(photo, 'thumb') : { ...NO_PHOTO, alt: piece.title },
    orderId: dto.order_id,
    orderNumber: dto.order_number,
    price: fromMoney(dto.price),
    boughtAt: dto.bought_at,
    where: dto.where,
    whereLabel: dto.where_label,
    nextStep: dto.next_step,
  }
}

export interface MyPiecesResult {
  pieces: readonly MyPiece[]
  status: 'loading' | 'ready' | 'error'
  retry: () => void
}

const samples = samplePieces.map(toMyPiece)
const sampleResult: MyPiecesResult = { pieces: samples, status: 'ready', retry: () => undefined }

function usePlaceholderPieces(): MyPiecesResult {
  return sampleResult
}

/** Her pieces from GET /api/v1/me/pieces/, once she is signed in. */
function useApiPieces(): MyPiecesResult {
  const { user, status: session } = useSession()
  const result = useQuery(
    session === 'ready' && user ? `me:pieces:${user.email}` : null,
    (signal) => listMyPieces(signal),
  )
  if (session === 'ready' && !user) return { pieces: [], status: 'ready', retry: result.retry }
  if (result.data) {
    return { pieces: result.data.map(toMyPiece), status: 'ready', retry: result.retry }
  }
  return {
    pieces: [],
    status: result.status === 'error' ? 'error' : 'loading',
    retry: result.retry,
  }
}

export const useMyPieces = env.dataSource === 'api' ? useApiPieces : usePlaceholderPieces

/** Her pieces with her courier now, for "1 order on its way". */
export function useInTransitCount(): number {
  const { pieces } = useMyPieces()
  return new Set(
    pieces.filter((piece) => piece.where === 'with_courier').map((piece) => piece.orderId),
  ).size
}
