import { ProductCard } from '@/features/catalog'
import { routes } from '@/shared/config'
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
 * Every lot of an open drop. Phones (Figma 01 · mobile): two equal columns of passport cards and
 * "See the drop". Wider: the lead piece large, the rest as passport cards, and a closing tile
 * with when the drop ends; on wide screens the lead piece takes a 2×2 block.
 */
export function DropFeatureGrid({ drop, shopHref, id = 'drop' }: DropFeatureGridProps) {
  const [lead, ...rest] = drop.pieces
  const closes = formatDropTime(new Date(drop.closesAt))
  const sold = drop.pieces.filter((piece) => piece.status === 'sold').length

  return (
    <Section id={id} className="scroll-mt-8">
      <SectionHeader
        eyebrow={`${formatDropLabel(drop)} · ${drop.title}`}
        title={`All ${spellCount(drop.pieces.length)} pieces`}
        aside={
          <>
            <span className="text-sm md:hidden">
              {drop.pieces.length - sold} left · {sold} sold · presented live{' '}
              {formatDropTime(new Date(drop.opensAt), 'short')}
            </span>
            <span className="hidden md:inline">Each piece is one of one · Closes {closes}</span>
          </>
        }
      />
      <ul className="mt-6 grid grid-cols-2 gap-4 md:mt-8 md:gap-5 lg:grid-cols-4">
        {lead && (
          <li className="md:col-span-2 lg:row-span-2">
            <ProductCard
              product={lead}
              size="feature"
              badge={
                <span className="hidden rounded-full bg-espresso px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-cream uppercase md:inline-block">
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
        <li className="hidden md:col-span-2 md:block lg:col-span-1">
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
      <a
        href={`${routes.shop}#drop-pieces`}
        className={buttonStyles({
          variant: 'outline',
          size: 'lg',
          className: 'mt-6 w-full md:hidden',
        })}
      >
        See the drop
      </a>
    </Section>
  )
}
