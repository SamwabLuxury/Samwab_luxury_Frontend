/**
 * Drops from the Samwab API (GET /drops/ and /drops/{number}/), mapped onto the app's `Drop`.
 * Shapes are copied from the API's OpenAPI schema.
 */
import { toProduct, type LotDto } from '@/features/catalog'
import { apiRequest, type Paginated } from '@/shared/api'
import type { Drop, DropPhase } from '../types'

export type ApiDropPhase = 'upcoming' | 'members' | 'open' | 'closed'

export interface DropDto {
  number: number
  name: string
  description: string
  phase: ApiDropPhase
  early_access_at: string
  opens_at: string
  closes_at: string
  lot_count: number
  sold_count: number
}

export interface DropPageDto extends DropDto {
  /** Whether the viewer is a confirmed list member who can buy before opening. */
  you_have_early_access: boolean
  /** Empty before early access, and for visitors not on the list during it. */
  lots: LotDto[]
}

const phases: Record<ApiDropPhase, DropPhase> = {
  upcoming: 'teaser',
  members: 'early-access',
  open: 'live',
  closed: 'recap',
}

export function toDrop(drop: DropDto | DropPageDto): Drop {
  const lots = 'lots' in drop ? drop.lots.toSorted((a, b) => a.lot_number - b.lot_number) : []
  return {
    number: drop.number,
    title: drop.name,
    phase: phases[drop.phase],
    opensAt: drop.opens_at,
    closesAt: drop.closes_at,
    pieces: lots.map(toProduct),
  }
}

/** Drops not yet closed, soonest first; or, with `closed`, past drops, latest first. */
export function listDrops(options: { closed?: boolean } = {}, signal?: AbortSignal) {
  return apiRequest<Paginated<DropDto>>('/api/v1/drops/', {
    query: { phase: options.closed ? 'closed' : undefined },
    ...(signal ? { signal } : {}),
  })
}

/** A drop's page: the lots the viewer may see now, sold or not. */
export function getDrop(number: number, signal?: AbortSignal) {
  return apiRequest<DropPageDto>(`/api/v1/drops/${number}/`, { ...(signal ? { signal } : {}) })
}
