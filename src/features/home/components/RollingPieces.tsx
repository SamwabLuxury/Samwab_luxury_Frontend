import { Link } from 'react-router'
import type { Product } from '@/features/catalog'
import { paths } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { cn } from '@/shared/lib/cn'
import { Media } from '@/shared/ui'

interface RollingPiecesProps {
  pieces: readonly Product[]
  /** Holds the strip in place; it can then be scrolled by hand. */
  still: boolean
}

/** The drop's pieces rolling past in an endless strip. Stops under the pointer or keyboard focus. */
export function RollingPieces({ pieces, still }: RollingPiecesProps) {
  // The second copy follows the first, so the loop has no seam.
  const copies = still ? [false] : [false, true]

  return (
    <div
      className={cn(
        'border-t border-gold/25 bg-black/30 py-4',
        still ? 'overflow-x-auto' : 'overflow-hidden',
      )}
    >
      <div
        className={cn(
          'flex w-max',
          !still &&
            'marquee focus-within:[animation-play-state:paused] hover:[animation-play-state:paused]',
        )}
      >
        {copies.map((isCopy) => (
          <ul
            key={String(isCopy)}
            aria-hidden={isCopy || undefined}
            aria-label={isCopy ? undefined : 'Pieces in this drop'}
            className="flex shrink-0"
          >
            {pieces.map((piece) => (
              <li key={piece.id} className="pr-4">
                <Link
                  to={paths.piece(piece.id)}
                  tabIndex={isCopy ? -1 : undefined}
                  className="group flex w-60 items-center gap-3 rounded-[3px] border border-gold/20 bg-white/5 p-2 transition-colors hover:border-gold/70 focus-visible:border-gold"
                >
                  <Media
                    asset={{ ...piece.image, alt: '' }}
                    priority
                    className="size-16 shrink-0 rounded-[2px]"
                    imageClassName="transition-transform duration-500 group-hover:scale-110"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[9px] tracking-[0.14em] text-gold-soft uppercase">
                      {piece.designer}
                    </span>
                    <span className="block truncate font-serif text-base text-cream">
                      {piece.name}
                    </span>
                    <span className="block font-mono text-[10px] text-cream/70">
                      {formatPrice(piece.price)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  )
}
