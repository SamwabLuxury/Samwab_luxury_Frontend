/**
 * The drops requests on their own, with no React or component code, so the server can run them
 * when it renders a public page (src/server/prefetch.ts) as well as the browser.
 */
import type { LotDto } from '@/features/catalog/server'
import { apiRequest } from '@/shared/api/client'
import type { Paginated } from '@/shared/api/pagination'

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

/** The query keys the drop schedule is read under, shared by `useDrops` and the server. */
export const dropKeys = {
  running: 'drops:running',
  closed: 'drops:closed',
  detail: (number: number) => `drop:${number}`,
} as const

/** The drops `useDrops` shows in detail: the open one, the list's one and the latest closed. */
export function dropsShownInDetail(
  running: Paginated<DropDto> | undefined,
  closed: Paginated<DropDto> | undefined,
): DropDto[] {
  const find = (phase: ApiDropPhase) => running?.results.find((drop) => drop.phase === phase)
  return [find('open'), find('members'), closed?.results[0]].filter(
    (drop): drop is DropDto => drop !== undefined,
  )
}
