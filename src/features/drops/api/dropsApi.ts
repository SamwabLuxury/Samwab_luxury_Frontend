/**
 * Drops from the Samwab API (GET /drops/ and /drops/{number}/), mapped onto the app's `Drop`.
 * Shapes are copied from the API's OpenAPI schema.
 */
import { toProduct } from '@/features/catalog/server'
import type { Drop, DropPhase } from '../types'
import type { ApiDropPhase, DropDto, DropPageDto } from './dropsRequests'

export {
  dropKeys,
  getDrop,
  listDrops,
  type ApiDropPhase,
  type DropDto,
  type DropPageDto,
} from './dropsRequests'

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
