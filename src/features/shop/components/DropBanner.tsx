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
      className="flex flex-col gap-5 rounded-[3px] border border-line bg-white px-5 py-6 md:flex-row md:items-end md:justify-between md:gap-6 md:px-10"
    >
      <div>
        <Eyebrow className="mb-2">{status}</Eyebrow>
        <h1
          id="drop-banner-title"
          className="font-serif text-[38px] leading-[1.15] font-normal tracking-tight md:text-3xl md:leading-9"
        >
          {formatDropLabel(drop)} · {drop.title}
        </h1>
        <p className="mt-3 text-[15px] leading-snug text-muted md:mt-2 md:text-[11px]">
          {capitalise(spellCount(drop.pieces.length))} pieces, presented by a person. No discounts,
          ever.
        </p>
      </div>
      <div className="flex flex-col items-start gap-1.5 md:items-end">
        <p className="text-[13px] text-muted md:text-[10px]">
          {left} of {drop.pieces.length} pieces left
        </p>
        <p className="font-mono text-[15px] text-ink md:text-xs">
          Presented live {formatDropTime(new Date(drop.opensAt), 'short')}
        </p>
        <a
          href={ctaHref}
          className={buttonStyles({
            size: 'lg',
            className:
              'mt-2 w-full md:mt-1.5 md:h-9 md:w-auto md:px-4 md:text-[11px] md:font-medium',
          })}
        >
          {ctaLabel}
        </a>
      </div>
    </section>
  )
}
