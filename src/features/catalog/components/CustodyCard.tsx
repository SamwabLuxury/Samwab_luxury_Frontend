import { Link } from '@/shared/router'
import { cn } from '@/shared/lib/cn'
import { padNumber, pluralize } from '@/shared/lib/text'
import {
  ArrowRightIcon,
  Eyebrow,
  Media,
  Monogram,
  Pill,
  ProgressTrack,
  type MediaAsset,
} from '@/shared/ui'
import type { CustodyRecord } from '../record/types'

interface CustodyCardProps {
  passportNumber: string
  custody: CustodyRecord
  /** Photo for the current event when the event has none of its own. */
  fallbackImage: MediaAsset
  /** Link to the full custody record page. */
  recordHref: string
  className?: string
}

/** Chain of custody at a glance: every hand-over on a track, the current one in detail. */
export function CustodyCard({
  passportNumber,
  custody,
  fallbackImage,
  recordHref,
  className,
}: CustodyCardProps) {
  const current = custody.events.at(-1)
  const handOvers = custody.events.length

  const steps = [
    ...custody.events.map((event, index) => ({
      id: event.id,
      label: event.stage,
      caption: event.date,
      state: index === handOvers - 1 ? ('current' as const) : ('done' as const),
    })),
    ...custody.upcoming.map((step) => ({
      id: `upcoming-${step.id}`,
      label: step.stage,
      caption: 'next',
      state: 'upcoming' as const,
    })),
  ]

  return (
    <article className={cn('rounded-[3px] border border-line bg-white p-5', className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <Eyebrow>Custody · Nº {passportNumber}</Eyebrow>
          <p className="mt-1 text-[11px] text-ink">{custody.summary}</p>
        </div>
        <Monogram size="xs" className="text-ink" />
      </div>

      <ProgressTrack steps={steps} variant="labels-above" className="mt-5" />

      {current && (
        <div className="mt-5 flex flex-col gap-4 rounded-[2px] bg-sand/70 p-4 sm:flex-row">
          <Media
            asset={current.image ?? fallbackImage}
            className="aspect-[4/3] w-full shrink-0 sm:w-40"
          />
          <div>
            <p className="font-mono text-[9px] text-gold uppercase">
              {padNumber(handOvers)} · {current.timestamp}
            </p>
            <h4 className="mt-1 font-serif text-xl leading-tight">{current.title}</h4>
            <p className="mt-1.5 text-[11px] text-ink/80">{current.body}</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {current.tags.map((tag) => (
                <li key={tag}>
                  <Pill>{tag}</Pill>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <p className="mt-4 flex items-start gap-2.5 rounded-[2px] border border-line px-3 py-2.5 text-[10px] text-muted">
        <span aria-hidden className="mt-0.5 size-2.5 shrink-0 rounded-full border border-ink/40" />
        {custody.next}
      </p>

      <Link
        to={recordHref}
        className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-ink"
      >
        <span className="underline underline-offset-4">
          See the full record · {pluralize(custody.seals, 'seal')},{' '}
          {pluralize(handOvers, 'hand-over')}
        </span>
        <ArrowRightIcon className="size-3" />
      </Link>
    </article>
  )
}
