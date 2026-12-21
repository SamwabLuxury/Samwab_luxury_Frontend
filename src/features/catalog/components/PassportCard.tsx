import { cn } from '@/shared/lib/cn'
import { DescriptionList, Hallmark, Pill, type HallmarkStep } from '@/shared/ui'
import type { PassportRecord, PassportStamp } from '../record/types'
import type { Product } from '../types'
import { pieceTitle } from '../lib/pieceTitle'
import { GradeSeal } from './GradeSeal'

const ALL_STAMPS: readonly PassportStamp[] = ['Received', 'Graded', 'Verified', 'Vault']

/** F28: each stamp is one of the designer's four hallmarks, in the same order. */
const STAMP_MARK: Record<PassportStamp, HallmarkStep> = {
  Received: 'received',
  Graded: 'graded',
  Verified: 'authenticated',
  Vault: 'custody',
}

interface PassportCardProps {
  product: Product
  passport: PassportRecord
  className?: string
}

/** The piece's passport, drawn as the physical document. */
export function PassportCard({ product, passport, className }: PassportCardProps) {
  const latestStamp = passport.stamps.at(-1)

  return (
    <article
      aria-label={`Passport Nº ${product.passportNumber}`}
      className={cn(
        'flex flex-col overflow-hidden rounded-[3px] border border-line-gold bg-white',
        className,
      )}
    >
      <div className="px-6 pt-5 pb-4 text-center">
        <p className="text-[9px] tracking-[0.2em] text-muted uppercase">Samwab · Passport</p>
        <h3 className="mt-3 font-serif text-2xl tracking-[0.06em] uppercase">
          {pieceTitle(product)}
        </h3>
        <p className="mt-1 text-[11px] text-muted">{passport.description}</p>
        <div className="mt-5 flex justify-center">
          <GradeSeal grade={product.grade} size="lg" />
        </div>
        <Pill variant={passport.verified ? 'solid' : 'pending'} dot className="mt-4">
          {passport.verified ? 'Verified' : 'Verification pending'}
        </Pill>
      </div>

      <DescriptionList
        className="border-t border-line px-6"
        items={[
          { label: 'Checked by', value: passport.checkedBy },
          { label: 'Condition', value: passport.condition },
          { label: 'Restoration', value: passport.restoration },
          { label: 'Custody', value: passport.custody },
        ]}
      />

      <ol aria-label="Stamps" className="grid grid-cols-4 gap-2 px-6 pt-4">
        {ALL_STAMPS.map((stamp) => {
          const earned = passport.stamps.includes(stamp)
          const latest = stamp === latestStamp
          return (
            <li
              key={stamp}
              className={cn(
                'flex flex-col items-center gap-1.5',
                latest ? 'text-gold-deep' : earned ? 'text-ink' : 'text-ink/30',
              )}
            >
              <Hallmark step={STAMP_MARK[stamp]} className="h-7" />
              <span
                className={cn(
                  'font-mono text-[9px] tracking-wider uppercase',
                  !earned && 'text-muted',
                )}
              >
                {stamp}
                {!earned && <span className="sr-only"> (not yet)</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="px-6 pt-3 pb-4 text-center text-[10px] text-muted">
        Full refund if it’s ever found not genuine.
      </p>

      <p className="mt-auto border-t border-line-gold bg-guilloche py-3 text-center font-mono text-xl tracking-wider text-ink">
        Nº {product.passportNumber}
      </p>
    </article>
  )
}
