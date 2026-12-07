import { useState } from 'react'
import { Link } from '@/shared/router'
import { formatDropLabel, formatDropTime, type Drop } from '@/features/drops'
import { paths } from '@/shared/config'
import { Media, Price, TextButton } from '@/shared/ui'

interface DropShowcaseProps {
  drop: Drop
  /** How many pieces to show before "+ N more in this drop" reveals the rest. */
  featuredCount?: number
}

/** A drop's pieces shown large; the first few up front, the rest revealed in place. */
export function DropShowcase({ drop, featuredCount = 3 }: DropShowcaseProps) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded ? drop.pieces : drop.pieces.slice(0, featuredCount)
  const hidden = drop.pieces.length - Math.min(featuredCount, drop.pieces.length)

  return (
    <section
      id="drop-pieces"
      aria-label={`${formatDropLabel(drop)} pieces`}
      className="scroll-mt-6"
    >
      <ul className="grid gap-6 sm:grid-cols-3">
        {shown.map((piece) => (
          <li key={piece.id}>
            <Link to={paths.piece(piece.id)} className="group block">
              <Media
                asset={piece.image}
                className="aspect-[4/5]"
                imageClassName="transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <p className="mt-3 font-mono text-[10px] text-muted">Nº {piece.passportNumber}</p>
              <h2 className="mt-1 font-serif text-xl font-normal">{piece.name}</h2>
              {piece.status === 'sold' ? (
                <span className="mt-0.5 block text-sm text-muted">Sold</span>
              ) : (
                <Price
                  amount={piece.price}
                  currency={piece.currency}
                  className="mt-0.5 block text-sm"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1">
        {hidden > 0 && (
          <TextButton aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
            {expanded ? 'Show fewer' : `+ ${hidden} more in this drop`}
          </TextButton>
        )}
        <span className="font-mono text-[10px] text-muted">
          {formatDropLabel(drop)} · {drop.pieces.length} pieces · presented live{' '}
          {formatDropTime(new Date(drop.opensAt), 'short')}
        </span>
      </div>
    </section>
  )
}
