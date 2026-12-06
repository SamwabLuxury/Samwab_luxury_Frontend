import type { PieceWhere } from '../api/myPiecesApi'
import type { MyPiece } from '../model/myPieces'

/**
 * Counters across the top of My Vault, counted from each piece's `where`. "Being checked" and
 * "Selling" wait for the consignment builds, so they are not shown yet.
 */
const counters: readonly { where: PieceWhere; label: string; note: string }[] = [
  { where: 'in_vault', label: 'In Vault 1', note: 'Kept for you, insured' },
  { where: 'with_courier', label: 'On its way to you', note: 'With your courier' },
  { where: 'delivered', label: 'With you', note: 'Delivered' },
]

export function PiecesSummary({ pieces }: { pieces: readonly MyPiece[] }) {
  return (
    <ul className="grid grid-cols-1 divide-line rounded-[3px] border border-line sm:grid-cols-3 sm:divide-x">
      {counters.map((counter) => {
        const count = pieces.filter((piece) => piece.where === counter.where).length
        return (
          <li key={counter.where} className="p-5">
            <p className="font-mono text-xl text-ink">{count}</p>
            <p className="mt-2 text-xs text-ink">{counter.label}</p>
            <p className="mt-0.5 text-[10px] text-muted">
              {count > 0 ? counter.note : 'None right now'}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
