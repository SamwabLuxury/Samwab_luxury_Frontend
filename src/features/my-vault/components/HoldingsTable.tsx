import { GradeSeal } from '@/features/catalog'
import { paths } from '@/shared/config'
import { Media, TextButton, TextLink } from '@/shared/ui'
import { statusLabels } from '../data/holdings.mock'
import type { Holding } from '../types'

const head = 'pb-2 text-left text-[9px] font-medium tracking-[0.16em] text-muted uppercase'

interface HoldingsTableProps {
  holdings: readonly Holding[]
  /** Opens the decision drawer for actions handled in place (choose, review offer). */
  onAction: (holding: Holding) => void
}

function actionTarget(holding: Holding): string | undefined {
  switch (holding.action.kind) {
    case 'choose':
    case 'offer':
      return undefined
    case 'verify':
      return paths.myVaultVerify(holding.product.id)
    default:
      return paths.myVaultPiece(holding.product.id)
  }
}

/** Every piece the member owns: where it is, and what happens next. */
export function HoldingsTable({ holdings, onAction }: HoldingsTableProps) {
  return (
    <table className="w-full border-collapse text-[11px]">
      <thead className="border-b border-ink/40">
        <tr>
          <th className={head}>Piece</th>
          <th className={`${head} hidden md:table-cell`}>Grade</th>
          <th className={head}>Where it is</th>
          <th className={`${head} hidden lg:table-cell`}>Next</th>
          <th className={head}>
            <span className="sr-only">Action</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {holdings.map((holding) => {
          const { product } = holding
          const target = actionTarget(holding)
          return (
            <tr key={product.id} className="align-top">
              <td className="py-4 pr-4">
                <div className="flex items-center gap-3">
                  <Media asset={product.image} className="aspect-[4/5] w-10 shrink-0" />
                  <div>
                    <p className="font-serif text-lg leading-tight text-ink">{product.name}</p>
                    <p className="font-mono text-[9px] text-muted uppercase">
                      Nº {product.passportNumber} · {product.designer} · {product.year}
                    </p>
                  </div>
                </div>
              </td>
              <td className="hidden py-4 pr-4 md:table-cell">
                <GradeSeal grade={product.grade} size="sm" />
              </td>
              <td className="py-4 pr-4">
                <p className="flex items-center gap-1.5 text-ink">
                  <span aria-hidden className="size-1.5 rounded-full bg-gold" />
                  {statusLabels[holding.status]}
                </p>
                <p className="mt-0.5 text-[10px] text-muted">{holding.statusNote}</p>
              </td>
              <td className="hidden py-4 pr-4 lg:table-cell">
                <p className="font-mono text-[9px] text-gold uppercase">{holding.next.when}</p>
                <p className="mt-0.5 max-w-xs text-[10px] text-ink">{holding.next.what}</p>
              </td>
              <td className="py-4 text-right">
                {target ? (
                  <TextLink to={target}>{holding.action.label}</TextLink>
                ) : (
                  <TextButton onClick={() => onAction(holding)}>{holding.action.label}</TextButton>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
