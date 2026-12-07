import { useState, type CSSProperties } from 'react'
import { Link } from '@/shared/router'
import type { Product } from '@/features/catalog'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { capitalise, spellCount } from '@/shared/lib/text'
import { ArrowRightIcon, buttonStyles, Media, Seal } from '@/shared/ui'
import { formatDropTime } from '../lib/countdown'
import { formatDropLabel } from '../lib/dropLabel'
import type { Drop } from '../types'

interface LiveHeroProps {
  drop: Drop
  /** Where "Shop the drop" goes, e.g. the grid further down the page. */
  ctaHref?: string
}

/**
 * The drop is on sale. Phones (Figma 01 · mobile): the photograph fills the screen with the
 * story over it. Wider screens: the story on a dark panel, one featured lot on the photograph
 * (step through them with the arrows), and every lot in a strip underneath.
 */
export function LiveHero({ drop, ctaHref = '#drop' }: LiveHeroProps) {
  const [index, setIndex] = useState(0)
  const pieces = drop.pieces
  const featured = pieces[index]
  const step = (delta: number) => setIndex((index + delta + pieces.length) % pieces.length)
  const closes = formatDropTime(new Date(drop.closesAt))
  const left = pieces.filter((piece) => piece.status !== 'sold').length
  const count = spellCount(pieces.length)
  const cover = pieces[0]?.image

  return (
    <section
      aria-label={`${formatDropLabel(drop)}: ${drop.title}`}
      className="relative isolate bg-espresso text-cream"
    >
      {cover && (
        <div aria-hidden className="absolute inset-0 -z-10 md:hidden">
          <Media asset={cover} priority className="h-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/0" />
        </div>
      )}
      <div className="grid lg:min-h-[560px] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]">
        <div className="flex min-h-[600px] flex-col justify-end px-4 pt-12 pb-10 md:min-h-0 md:justify-between md:px-10 md:py-12 lg:px-14 lg:py-16">
          <div>
            <p className="text-[13px] tracking-[0.16em] text-cream uppercase md:hidden">
              {formatDropLabel(drop)} · Open now · {left} of {pieces.length} left
            </p>
            <p className="hidden font-mono text-micro tracking-[0.18em] text-gold-soft uppercase md:block">
              {formatDropLabel(drop)} · Now open
            </p>
            <h1 className="mt-4 max-w-sm font-serif text-[56px] leading-[1.02] font-light md:mt-5 md:text-5xl lg:text-6xl">
              {drop.title}.
            </h1>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-cream/90 md:hidden">
              {capitalise(count)} pieces. Each one graded, photographed and passported.
            </p>
            <p className="mt-5 hidden max-w-sm text-sm leading-relaxed text-cream/75 md:block">
              {capitalise(count)} pieces chosen for the way they’ll be used, not the way they’re
              photographed.
            </p>
            <a
              href={ctaHref}
              className={buttonStyles({
                variant: 'light',
                size: 'lg',
                className: 'mt-6 w-full md:hidden',
              })}
            >
              See the {count} pieces
            </a>
            <a
              href={ctaHref}
              className={buttonStyles({
                variant: 'light',
                size: 'sm',
                className: 'mt-7 hidden md:inline-flex',
              })}
            >
              Shop the drop
            </a>
          </div>
          <div className="mt-12 hidden border-t border-cream/15 pt-5 md:block">
            <p className="font-mono text-micro tracking-[0.18em] text-gold-soft uppercase">
              Closes {closes}
            </p>
            <p className="mt-1.5 text-xs text-cream/70">Each piece is one of one.</p>
          </div>
        </div>

        {featured && (
          <div className="relative hidden min-h-[420px] overflow-hidden md:block lg:min-h-0">
            <Media asset={featured.image} priority className="absolute inset-0" />
            <Seal
              value="SW"
              size="md"
              label="Samwab seal"
              className="absolute top-6 left-6 bg-cream/90 font-serif text-ink"
            />
            <FeaturedCard
              piece={featured}
              position={index + 1}
              of={pieces.length}
              onPrevious={() => step(-1)}
              onNext={() => step(1)}
            />
          </div>
        )}
      </div>

      <LotStrip pieces={pieces} active={index} onSelect={setIndex} />
    </section>
  )
}

interface FeaturedCardProps {
  piece: Product
  position: number
  of: number
  onPrevious: () => void
  onNext: () => void
}

function FeaturedCard({ piece, position, of, onPrevious, onNext }: FeaturedCardProps) {
  return (
    <div
      aria-live="polite"
      className="absolute right-4 bottom-4 left-4 bg-cream p-5 text-ink sm:left-auto sm:w-80 lg:right-8 lg:bottom-8"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="font-mono text-micro tracking-[0.16em] text-gold uppercase">
          Featured · {position} of {of}
        </p>
        <div className="flex gap-1.5">
          <ArrowButton label="Previous piece" onClick={onPrevious} flipped />
          <ArrowButton label="Next piece" onClick={onNext} />
        </div>
      </div>
      <p className="mt-2 font-serif text-xl leading-snug">{piece.name}</p>
      <p className="mt-1 text-[11px] text-muted">
        {piece.designer}
        {piece.grade && <> · {piece.grade}</>} · {formatPrice(piece.price, piece.currency)}
      </p>
      <Link
        to={paths.piece(piece.id)}
        className="mt-3 inline-block text-[11px] underline underline-offset-4"
      >
        View piece
      </Link>
    </div>
  )
}

function ArrowButton({
  label,
  onClick,
  flipped = false,
}: {
  label: string
  onClick: () => void
  flipped?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-7 items-center justify-center rounded-full border border-ink/30 hover:border-ink"
    >
      <ArrowRightIcon className={cn('size-3', flipped && 'rotate-180')} />
    </button>
  )
}

interface LotStripProps {
  pieces: readonly Product[]
  active: number
  onSelect: (index: number) => void
}

/** Seconds each lot takes to travel its own width; sets the strip's speed whatever its length. */
const SECONDS_PER_LOT = 5

/**
 * Every lot as a card in a row under the hero, drifting right on a loop; choosing one features
 * it on the photograph. It holds still under the pointer or keyboard focus, and for anyone who
 * asks for less motion (then it scrolls by hand instead).
 */
function LotStrip({ pieces, active, onSelect }: LotStripProps) {
  // Two copies side by side make the loop seamless; only the first is announced and focusable.
  const copies = [0, 1] as const
  return (
    <div className="group scrollbar-none hidden overflow-hidden border-t border-cream/10 bg-oxblood py-3 motion-reduce:overflow-x-auto md:block">
      <div
        className="flex w-max animate-marquee-right group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{ '--marquee-duration': `${pieces.length * SECONDS_PER_LOT}s` } as CSSProperties}
      >
        {copies.map((copy) => (
          <ul
            key={copy}
            aria-label={copy === 0 ? 'Lots' : undefined}
            aria-hidden={copy === 1 || undefined}
            className={cn('flex shrink-0', copy === 1 && 'motion-reduce:hidden')}
          >
            {pieces.map((piece, index) => (
              <li key={piece.id} className="w-56 shrink-0 pl-3">
                <LotCard
                  piece={piece}
                  active={index === active}
                  focusable={copy === 0}
                  onSelect={() => onSelect(index)}
                />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}

interface LotCardProps {
  piece: Product
  active: boolean
  focusable: boolean
  onSelect: () => void
}

function LotCard({ piece, active, focusable, onSelect }: LotCardProps) {
  return (
    <button
      type="button"
      tabIndex={focusable ? undefined : -1}
      aria-pressed={active}
      aria-label={`Feature ${piece.name}`}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 rounded-[3px] border p-2 text-left transition-colors',
        active
          ? 'border-gold/70 bg-cream/10'
          : 'border-cream/10 bg-cream/4 hover:border-cream/25 hover:bg-cream/8',
      )}
    >
      <Media asset={piece.image} className="size-12 shrink-0 rounded-xs" />
      <span className="min-w-0">
        <span className="block font-mono text-[9px] tracking-[0.14em] text-gold-soft uppercase">
          {piece.designer}
        </span>
        <span className="block truncate font-serif text-base leading-tight text-cream">
          {piece.name}
        </span>
        <span className="block font-mono text-[10px] text-cream/70">
          {piece.status === 'sold' ? 'Sold' : formatPrice(piece.price, piece.currency)}
        </span>
      </span>
    </button>
  )
}
