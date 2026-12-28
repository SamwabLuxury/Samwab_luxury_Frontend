/**
 * The selling desk's data (F32, backend E65): her listings and the desk's counts. Real data from
 * `GET /api/v1/sell/listings/` and `GET /api/v1/sell/desk/`; sample data in placeholder mode.
 */
import { apiRequest, fetchUpTo, fromMoney, type Money } from '@/shared/api'
import type { MediaAsset } from '@/shared/ui/mediaAsset'

export type DeskListingStatus = 'live' | 'matched' | 'sold' | 'withdrawn' | 'expired'

export interface DeskListing {
  id: string
  title: string
  brand: string
  passportNumber: string | null
  status: DeskListingStatus
  /** Whole dollars. */
  price: number
  takesOffers: boolean
  /** Buyers' offers waiting for her answer. */
  openOffers: number
  /** E66: `conversationId` is where she answers it (`/messages/{id}`). */
  bestOffer: { amount: number; expiresAt: string; conversationId: string } | null
  dropNumber: number | null
  authenticated: boolean
  image: MediaAsset | null
}

export interface DeskSummary {
  live: number
  sold: number
  openOffers: number
  /** Her pieces kept in the vault and not for sale (F41, backend E76). */
  inVault: number
}

/** A piece of hers kept in the vault and not for sale (F41): the desk's "not listed" rows. */
export interface DeskVaultPiece {
  id: string
  title: string
  brand: string
  passportNumber: string | null
  /** "Vault 1 · shelf 14-B". */
  where: string
  image: MediaAsset | null
}

export interface DeskService {
  listings(signal?: AbortSignal): Promise<DeskListing[]>
  summary(signal?: AbortSignal): Promise<DeskSummary>
  vaultPieces(signal?: AbortSignal): Promise<DeskVaultPiece[]>
}

interface MediaDto {
  sizes: { thumb: string }
  kind: string
  alt: string
  sort_order?: number
}

interface DeskListingDto {
  id: string
  piece: {
    title: string
    brand: { name: string }
    passport_number: string | null
    media: MediaDto[]
  }
  ask: Money
  status: DeskListingStatus
  verification_label: string
  takes_offers: boolean
  open_offers: number
  best_offer: { id: string; amount: Money; expires_at: string; conversation_id: string } | null
  drop_number: number | null
}

function cover(media: MediaDto[]): MediaAsset | null {
  const [first] = [...media].sort(
    (a, b) =>
      Number(b.kind === 'listing') - Number(a.kind === 'listing') ||
      (a.sort_order ?? 0) - (b.sort_order ?? 0),
  )
  return first ? { src: first.sizes.thumb, alt: first.alt, tone: 'stone' } : null
}

interface DeskVaultPieceDto {
  piece: {
    id: string
    title: string
    brand: { name: string }
    passport_number: string | null
    media: MediaDto[]
  }
  where: string
}

export function toDeskVaultPiece(dto: DeskVaultPieceDto): DeskVaultPiece {
  return {
    id: dto.piece.id,
    title: dto.piece.title,
    brand: dto.piece.brand.name,
    passportNumber: dto.piece.passport_number,
    where: dto.where,
    image: cover(dto.piece.media),
  }
}

export function toDeskListing(dto: DeskListingDto): DeskListing {
  return {
    id: dto.id,
    title: dto.piece.title,
    brand: dto.piece.brand.name,
    passportNumber: dto.piece.passport_number,
    status: dto.status,
    price: fromMoney(dto.ask),
    takesOffers: dto.takes_offers,
    openOffers: dto.open_offers,
    bestOffer: dto.best_offer
      ? {
          amount: fromMoney(dto.best_offer.amount),
          expiresAt: dto.best_offer.expires_at,
          conversationId: dto.best_offer.conversation_id,
        }
      : null,
    dropNumber: dto.drop_number,
    authenticated: ['verified', 'authenticated_by_legitapp'].includes(dto.verification_label),
    image: cover(dto.piece.media),
  }
}

export const apiDesk: DeskService = {
  async listings(signal) {
    const { items } = await fetchUpTo<DeskListingDto>('/api/v1/sell/listings/', {}, 200, signal)
    return items.map(toDeskListing)
  },
  async summary(signal) {
    const dto = await apiRequest<{
      live: number
      sold: number
      open_offers: number
      in_vault?: number
    }>('/api/v1/sell/desk/', signal ? { signal } : {})
    return {
      live: dto.live,
      sold: dto.sold,
      openOffers: dto.open_offers,
      inVault: dto.in_vault ?? 0,
    }
  },
  async vaultPieces(signal) {
    const { items } = await fetchUpTo<DeskVaultPieceDto>(
      '/api/v1/sell/vault-pieces/',
      {},
      100,
      signal,
    )
    return items.map(toDeskVaultPiece)
  },
}
