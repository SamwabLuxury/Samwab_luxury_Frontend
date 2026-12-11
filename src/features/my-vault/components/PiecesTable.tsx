import { COLLECT_IN_PERSON } from '@/features/checkout'
import { GradeSeal } from '@/features/catalog'
import { paths } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Media, TextLink } from '@/shared/ui'
import type { PieceNextStep } from '../api/myPiecesApi'
import type { MyPiece } from '../model/myPieces'

const head = 'pb-2 text-left text-[9px] font-medium tracking-[0.16em] text-muted uppercase'

/** The button for what she has to do next; collecting in person stays hidden until it is on. */
const nextStepLabels: Partial<Record<PieceNextStep, string>> = {
  book_courier: 'Book your courier',
  courier_booked: 'Change the booking',
  ...(COLLECT_IN_PERSON
    ? { book_collection: 'Book your visit', collection_booked: 'Change your visit' }
    : {}),
}

/** "Paid 4 Dec" */
function paidOn(iso: string): string {
  return `Paid ${new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
}

/** Every piece she owns (GET /api/v1/me/pieces/): what she paid, where it is, what's next. */
export function PiecesTable({ pieces }: { pieces: readonly MyPiece[] }) {
  return (
    <table className="w-full border-collapse text-[11px]">
      <thead className="border-b border-ink/40">
        <tr>
          <th className={head}>Piece</th>
          <th className={`${head} hidden md:table-cell`}>Price</th>
          <th className={head}>Where it is</th>
          <th className={head}>
            <span className="sr-only">Next</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {pieces.map((piece) => {
          const action = nextStepLabels[piece.nextStep]
          return (
            <tr key={`${piece.orderId}-${piece.id}`} className="align-top">
              <td className="py-4 pr-4">
                <div className="flex items-center gap-3">
                  <Media asset={piece.image} className="aspect-[4/5] w-10 shrink-0" />
                  <div>
                    <p className="font-serif text-lg leading-tight text-ink">{piece.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-1.5 font-mono text-[9px] text-muted uppercase">
                      {piece.brand}
                      {piece.passportNumber && <> · Passport Nº {piece.passportNumber}</>}
                      {piece.grade && <GradeSeal grade={piece.grade} size="xs" />}
                    </p>
                  </div>
                </div>
              </td>
              <td className="hidden py-4 pr-4 md:table-cell">
                <p className="font-mono text-ink">{formatPrice(piece.price)}</p>
                <p className="mt-0.5 text-[10px] text-muted">{paidOn(piece.boughtAt)}</p>
              </td>
              <td className="py-4 pr-4">
                <p className="flex items-center gap-1.5 text-ink">
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
                  {piece.whereLabel}
                </p>
                {piece.vaultLocation && (
                  <p className="mt-0.5 font-mono text-[9px] text-muted">{piece.vaultLocation}</p>
                )}
                <p className="mt-0.5 text-[10px] text-muted">Order {piece.orderNumber}</p>
              </td>
              <td className="py-4 text-right">
                <TextLink
                  to={
                    piece.nextStep === 'book_courier' || piece.nextStep === 'courier_booked'
                      ? paths.orderCourier(piece.orderId)
                      : paths.order(piece.orderId)
                  }
                >
                  {action ?? 'See the order'}
                </TextLink>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
