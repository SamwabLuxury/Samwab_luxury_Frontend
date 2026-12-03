import { ProductCard } from '@/features/catalog'
import { padNumber, spellCount } from '@/shared/lib/text'
import { buttonStyles, Section, SectionHeader } from '@/shared/ui'
import { formatDropTime } from '../lib/countdown'
import { formatDropLabel } from '../lib/dropLabel'
import type { Drop } from '../types'

interface DropFeatureGridProps {
  drop: Drop
  /** "Shop all pieces" on the closing tile. */
  shopHref: string
  id?: string
}

/**
 * Every lot of an open drop: the lead piece large, the rest as passport cards, and a closing
 * tile with when the drop ends. On wide screens the lead piece takes a 2×2 block.
 */
export function DropFeatureGrid({ drop, shopHref, id = 'drop' }: DropFeatureGridProps) {
  const [lead, ...rest] = drop.pieces
  const closes = formatDropTime(new Date(drop.closesAt))

  return (
    <Section id={id} className="scroll-mt-8">
      <SectionHeader
        eyebrow={`${formatDropLabel(drop)} · ${drop.title}`}
        title={`All ${spellCount(drop.pieces.length)} pieces`}
        aside={`Each piece is one of one · Closes ${closes}`}
      />
      <ul className="mt-8 grid grid-cols-2 gap-4 md:gap-5 lg:grid-cols-4">
        {lead && (
          <li className="col-span-2 lg:row-span-2">
            <ProductCard
              product={lead}
              size="feature"
              badge={
                <span className="rounded-full bg-espresso px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-cream uppercase">
                  Featured · Nº {padNumber(1)}
                </span>
              }
            />
          </li>
        )}
        {rest.map((piece) => (
          <li key={piece.id}>
            <ProductCard product={piece} />
          </li>
        ))}
        <li className="col-span-2 lg:col-span-1">
          <div className="flex h-full min-h-64 flex-col justify-between rounded-[3px] bg-espresso p-6 text-cream">
            <div>
              <p className="font-mono text-micro tracking-[0.16em] text-gold-soft uppercase">
                Shop closes
              </p>
              <p className="mt-2 font-serif text-3xl leading-tight">{closes}</p>
              <p className="mt-3 text-xs text-cream/70">Each piece is one of one.</p>
            </div>
            <a
              href={shopHref}
              className={buttonStyles({
                variant: 'light',
                size: 'sm',
                className: 'mt-6 self-start',
              })}
            >
              Shop all pieces
            </a>
          </div>
        </li>
      </ul>
    </Section>
  )
}
