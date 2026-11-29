import { statusLabels } from '../data/holdings.mock'
import type { Holding, HoldingStatus } from '../types'

/** The four counters from the design; pieces awaiting the buyer's own check are listed but not counted. */
const ORDER = [
  'in-vault',
  'being-checked',
  'on-its-way',
  'selling',
] as const satisfies readonly HoldingStatus[]

const notes: Record<(typeof ORDER)[number], (pieces: readonly Holding[]) => string> = {
  'in-vault': () => 'Kept for you, insured',
  'being-checked': (pieces) => `${pieces.map(firstName).join(', ')}, result in 4–6 days`,
  'on-its-way': (pieces) => `${pieces.map(firstName).join(', ')}, ready for your courier`,
  selling: (pieces) => `${pieces.map(firstName).join(', ')}, one offer`,
}

function firstName(holding: Holding): string {
  return holding.product.name.split(/[ ,]/)[0] ?? holding.product.name
}

/** Four counters across the top of My Vault. */
export function HoldingsSummary({ holdings }: { holdings: readonly Holding[] }) {
  return (
    <ul className="grid grid-cols-2 divide-line rounded-[3px] border border-line md:grid-cols-4 md:divide-x">
      {ORDER.map((status) => {
        const pieces = holdings.filter((holding) => holding.status === status)
        return (
          <li key={status} className="p-5">
            <p className="font-mono text-xl text-ink">{pieces.length}</p>
            <p className="mt-2 text-xs text-ink">{statusLabels[status]}</p>
            <p className="mt-0.5 text-[10px] text-muted">
              {pieces.length > 0 ? notes[status](pieces) : 'None right now'}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
