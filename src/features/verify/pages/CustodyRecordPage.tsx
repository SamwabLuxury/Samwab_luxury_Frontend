import { useState } from 'react'
import { notFound, useParams } from '@/shared/router'
import {
  pieceTitle,
  type CustodyEvent,
  type HandOverCategory,
  type ProofKind,
} from '@/features/catalog'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { padNumber } from '@/shared/lib/text'
import {
  ArrowRightIcon,
  Media,
  Pill,
  Section,
  TextButton,
  TextLink,
  type MediaAsset,
} from '@/shared/ui'
import { usePassportRecord } from '../model/usePassportRecord'

const proof: Record<ProofKind, { label: string; action: string }> = {
  film: { label: 'Filmed', action: 'Watch' },
  photos: { label: 'Photos', action: 'View' },
  signature: { label: 'Signed', action: 'View' },
  certificate: { label: 'Certificate', action: 'View' },
}

type Filter = 'all' | HandOverCategory

const filterLabels: Record<Filter, string> = {
  all: 'All',
  seal: 'Seals',
  check: 'Checks',
  move: 'Moves',
}

/** Every hand that held a piece, with the proof for each. Public: anyone can check a passport. */
export function CustodyRecordPage() {
  const { pieceId = '' } = useParams()
  const state = usePassportRecord(pieceId)
  const [filter, setFilter] = useState<Filter>('all')

  if (state.status === 'not-found') notFound()
  if (state.status === 'loading') {
    return (
      <Section spacing="sm">
        <p aria-busy="true" className="py-24 text-center text-xs text-muted">
          Opening the record…
        </p>
      </Section>
    )
  }
  if (state.status === 'error') {
    return (
      <Section spacing="sm">
        <div role="alert" className="py-24 text-center">
          <p className="font-serif text-2xl">The record didn’t load.</p>
          <TextButton className="mt-4" onClick={state.retry}>
            Try again
          </TextButton>
        </div>
      </Section>
    )
  }

  const { product, record } = state
  const { custody } = record
  const events = custody.events
  const currentId = events.at(-1)?.id
  const count = (category: Filter) =>
    category === 'all'
      ? events.length
      : events.filter((event) => event.category === category).length
  const shown = filter === 'all' ? events : events.filter((event) => event.category === filter)

  const stats = [
    { value: custody.seals, label: custody.seals === 1 ? 'seal' : 'seals' },
    { value: events.length, label: 'hand-overs' },
    { value: custody.gaps, label: 'gaps' },
  ]

  return (
    <Section spacing="sm">
      <header className="grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-5 border-b border-line pb-6 md:flex md:gap-5">
        <Media asset={product.image} className="aspect-square w-16 shrink-0" />
        <div className="min-w-0 flex-1">
          <TextLink
            to={`${routes.verify}?n=${encodeURIComponent(product.passportCode ?? product.passportNumber)}`}
            className="text-[10px]"
          >
            ‹ Passport Nº {product.passportNumber}
          </TextLink>
          <h1 className="mt-1 font-serif text-[26px] leading-tight font-normal tracking-tight md:text-3xl">
            Custody record · {pieceTitle(product)}
          </h1>
          <p className="mt-1 text-[11px] text-muted">
            Every hand that held it, with the proof for each.
          </p>
        </div>
        {/* On phones the counts get their own row, so the title keeps its width. */}
        <dl className="col-span-2 flex divide-x divide-line md:col-span-1">
          {stats.map((stat) => (
            <div key={stat.label} className="px-4 text-center first:pl-0 last:pr-0">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-serif text-3xl leading-none text-ink">{stat.value}</dd>
              <dd aria-hidden className="mt-1 text-[9px] text-muted">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <p className="mt-6 rounded-[2px] bg-sand/80 px-4 py-3 text-[11px] text-ink/80">
        <span className="mr-2 text-gold">How to read this</span>A seal is a numbered tag we close in
        front of the owner and open on camera. While a seal is intact, nobody can have touched the
        piece.
      </p>

      <div role="group" aria-label="Filter hand-overs" className="mt-5 flex flex-wrap gap-2">
        {(Object.keys(filterLabels) as Filter[]).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
            className={cn(
              'h-7 rounded-full border px-3 text-[10px] transition-colors',
              filter === option
                ? 'border-espresso bg-espresso text-cream'
                : 'border-ink/30 text-ink hover:border-ink',
            )}
          >
            {filterLabels[option]} · {count(option)}
          </button>
        ))}
      </div>

      {events.length === 0 && (
        <p className="mt-6 border-y border-line py-10 text-center text-[11px] text-muted">
          No hand-overs recorded yet. Each one appears here, with its proof, as the piece moves.
        </p>
      )}

      <ol className="mt-6 border-t border-line">
        {shown.map((event) => (
          <HandOverRow
            key={event.id}
            index={events.indexOf(event) + 1}
            event={event}
            current={event.id === currentId}
            fallbackImage={product.image}
          />
        ))}
        {filter === 'all' &&
          custody.upcoming.map((step) => (
            <li
              key={step.id}
              className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-3 border-b border-dashed border-line py-4 md:grid-cols-[48px_1fr] md:gap-4"
            >
              <span className="font-mono text-[9px] text-muted">Next</span>
              <span>
                <span className="block font-serif text-lg text-muted">{step.title}</span>
                <span className="block text-[10px] text-muted">{step.note}</span>
              </span>
            </li>
          ))}
      </ol>

      <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
        Films are kept for as long as the piece is with us. Ask the concierge to see any of them.
        <TextButton onClick={() => window.print()}>Download the record (PDF)</TextButton>
      </p>
    </Section>
  )
}

interface HandOverRowProps {
  index: number
  event: CustodyEvent
  current: boolean
  fallbackImage: MediaAsset
}

function HandOverRow({ index, event, current, fallbackImage }: HandOverRowProps) {
  const { label, action } = proof[event.proof]
  return (
    <li
      aria-current={current ? 'step' : undefined}
      className={cn(
        // Phones: number, photo and words in a row, the proof underneath the words.
        'grid grid-cols-[28px_84px_minmax(0,1fr)] items-start gap-x-3 gap-y-2 border-b border-line py-4 md:grid-cols-[48px_140px_minmax(0,1fr)_auto] md:items-center md:gap-4',
        current && 'bg-white px-4',
      )}
    >
      <span className={cn('font-serif text-base md:text-lg', current ? 'text-gold' : 'text-ink')}>
        {padNumber(index)}
      </span>
      <Media asset={event.image ?? fallbackImage} className="aspect-[3/2]" />
      <div className="min-w-0">
        <p className={cn('font-mono text-[9px]', current ? 'text-gold' : 'text-muted')}>
          {event.day}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-serif text-[17px] leading-tight text-ink md:text-lg">
          {event.from && event.to ? (
            <>
              {event.from}
              <ArrowRightIcon className="size-3.5" />
              {event.to}
            </>
          ) : (
            event.title
          )}
        </p>
        <p className="mt-0.5 text-[10px] text-muted">{event.note}</p>
      </div>
      <div className="col-start-3 flex items-center gap-4 md:col-start-auto">
        <Pill variant={current ? 'pending' : 'outline'}>{label}</Pill>
        <TextButton>{action}</TextButton>
      </div>
    </li>
  )
}
