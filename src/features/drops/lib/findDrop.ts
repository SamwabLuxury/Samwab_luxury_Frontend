import { currentDrop, nextDrop } from '../data/drops.mock'
import type { Drop } from '../types'

const drops: readonly Drop[] = [currentDrop, nextDrop]

/** The drop a piece is listed in, if any. Vault pieces belong to none. */
export function findDropOf(pieceId: string): Drop | undefined {
  return drops.find((drop) => drop.pieces.some((piece) => piece.id === pieceId))
}
