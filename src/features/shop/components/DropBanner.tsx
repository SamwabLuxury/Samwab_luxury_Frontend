import { formatDropLabel, formatDropTime, type Drop } from '@/features/drops'
import { capitalise, spellCount } from '@/shared/lib/text'
import { buttonStyles, Eyebrow } from '@/shared/ui'

interface DropBannerProps {
  drop: Drop
  status?: string
  ctaLabel?: string
  ctaHref?: string
}

/** Card announcing a drop: name, how many pieces remain, and a call to action. */
export function DropBanner({
  drop,
  status = 'Open',
  ctaLabel = 'Shop the pieces',
  ctaHref = '#drop-pieces',
}: DropBannerProps) {
  const left = drop.pieces.filter((piece) => piece.status === 'available').length

  return (
    <section
      aria-labelledby="drop-banner-title"
      className="flex flex-col gap-6 rounded-[3px] border border-line bg-white px-6 py-6 md:flex-row md:items-end md:justify-between md:px-10"
    >
      <div>
        <Eyebrow className="mb-2">{status}</Eyebrow>
        <h1 id="drop-banner-title" className="font-serif text-3xl font-normal tracking-tight">
          {formatDropLabel(drop)} · {drop.title}
        </h1>
        <p className="mt-2 text-[11px] text-muted">
          {capitalise(spellCount(drop.pieces.length))} pieces, presented by a person. No discounts,
          ever.
        </p>
      </div>
      <div className="flex flex-col items-start gap-1.5 md:items-end">
        <p className="text-[10px] text-muted">
          {left} of {drop.pieces.length} pieces left
        </p>
        <p className="font-mono text-xs text-ink">
          Presented live {formatDropTime(new Date(drop.opensAt), 'short')}
        </p>
        <a href={ctaHref} className={buttonStyles({ size: 'sm', className: 'mt-1.5 h-9' })}>
          {ctaLabel}
        </a>
      </div>
    </section>
  )
}
