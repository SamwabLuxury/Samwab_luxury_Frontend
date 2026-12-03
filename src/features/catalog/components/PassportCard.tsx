import { cn } from '@/shared/lib/cn'
import { DescriptionList, Pill } from '@/shared/ui'
import type { PassportRecord, PassportStamp } from '../record/types'
import type { Product } from '../types'
import { pieceTitle } from '../lib/pieceTitle'
import { GradeSeal } from './GradeSeal'

const ALL_STAMPS: readonly PassportStamp[] = ['Received', 'Graded', 'Verified', 'Vault']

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

      <ol
        aria-label="Stamps"
        className="flex flex-wrap items-center justify-center gap-1 px-6 pt-4"
      >
        {ALL_STAMPS.map((stamp, index) => {
          const earned = passport.stamps.includes(stamp)
          return (
            <li key={stamp} className="flex items-center gap-1">
              {index > 0 && (
                <span aria-hidden className="text-[9px] text-muted">
                  /
                </span>
              )}
              <span
                className={cn(
                  'border px-1.5 py-0.5 font-mono text-[8px] tracking-wider uppercase',
                  stamp === latestStamp
                    ? 'border-gold bg-gold text-white'
                    : earned
                      ? 'border-ink/70 text-ink'
                      : 'border-dashed border-ink/30 text-muted',
                )}
              >
                {stamp}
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
