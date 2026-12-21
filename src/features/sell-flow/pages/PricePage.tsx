import { useState, type FormEvent } from 'react'
import { useQuery } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, useNavigate } from '@/shared/router'
import { Button, Field, TextInput } from '@/shared/ui'
import type { Price, SellStatus, Submission } from '../api/sellApi'
import {
  Notice,
  SellBagFrame,
  StepHeading,
  chapterLabel,
  monoLabel,
} from '../components/SellBagFrame'
import { TickBox, linkStyle, sellInput } from '../components/SellParts'
import { dollars, feeOn, parseDollars } from '../lib/steps'
import { sellService } from '../model/service'
import { useAcceptedDraft } from '../model/useAcceptedDraft'

/** The API's limits on an asking price: $1 to $1,000,000. */
const MIN_CENTS = 100
const MAX_CENTS = 100_000_000

/** "4,800" in the field: whole dollars with commas, cents only when she typed them. */
function asTyped(cents: number): string {
  return dollars(cents).replace('$', '')
}

/**
 * S11 "Your price." (chapter V): the suggested range (a suggestion only), from recent sales, from
 * what sellers ask on eBay now, or from our pricing model (build E53); while it is worked out, a
 * short wait; or a specialist's, when there are too few sales or prices disagree. Then her asking
 * price, with what she receives after the fee, and the lowest price she'd accept, never shown to
 * buyers. Both travel to the agreement (S14).
 */
export function PricePage() {
  const found = useAcceptedDraft(4)
  if (!found.submission) return found.page
  return <PriceForm submission={found.submission} status={found.status} />
}

function PriceForm({ submission, status }: { submission: Submission; status: SellStatus }) {
  const navigate = useNavigate()
  const price = status.price
  const typical = price?.typical?.amount ?? null
  // Her own typing, once she has typed; until then the typical price, when there is one (a range
  // still being worked out fills the field when it arrives).
  const [typed, setAsk] = useState<string | null>(null)
  const ask = typed ?? (typical === null ? '' : asTyped(typical))
  const [floor, setFloor] = useState('')
  // S11 "Let buyers make offers" (E62): on unless she unticks it; her lowest price only acts on
  // offers, so with offers off it is neither checked nor sent.
  const [offers, setOffers] = useState(true)
  const [problems, setProblems] = useState<{ ask?: string; floor?: string }>({})
  // The fee rate, read once from the API; the amounts then follow her typing at once.
  const preview = useQuery(`sell-preview:${submission.id}:${typical ?? 100_000}`, (signal) =>
    sellService.payoutPreview(submission.id, typical ?? 100_000, signal),
  )
  const feeBps = preview.data?.fee_bps ?? null
  const askCents = parseDollars(ask)

  function go(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found: { ask?: string; floor?: string } = {}
    const floorText = offers ? floor.trim() : ''
    const floorCents = floorText ? parseDollars(floorText) : null
    if (!ask.trim()) found.ask = 'Add your asking price.'
    else if (askCents === null || askCents < MIN_CENTS || askCents > MAX_CENTS) {
      found.ask = 'Add a price between $1 and $1,000,000.'
    }
    if (floorText && (floorCents === null || floorCents < MIN_CENTS)) {
      found.floor = 'Add a price of at least $1, or leave it empty.'
    } else if (floorCents !== null && askCents !== null && floorCents > askCents) {
      found.floor = 'Your lowest price can’t be above your asking price.'
    }
    setProblems(found)
    if (Object.keys(found).length > 0 || askCents === null) return
    // S12 (F21) comes between her price and the agreement.
    navigate(paths.sellBagAuthenticate(submission.id, askCents, floorCents, offers))
  }

  return (
    <form noValidate onSubmit={go}>
      <SellBagFrame
        chapter={4}
        actions={
          <>
            <Button type="submit" className="h-12 flex-1 px-6 lg:flex-none">
              Continue
            </Button>
            <Link to={paths.sellBagHow(submission.id)} className={linkStyle}>
              Back
            </Link>
          </>
        }
      >
        <StepHeading
          label={chapterLabel(4)}
          title="Your price."
          intro={
            price?.set_by === 'recent_sales'
              ? 'We suggest a range from recent sales. It’s a suggestion only; you set the price.'
              : 'We suggest a range for your bag. It’s a suggestion only; you set the price.'
          }
        />
        {price?.status === 'ready' && price.low && price.typical && price.high ? (
          <Range price={price} ask={askCents} />
        ) : price?.status === 'pending' ? (
          <section
            aria-label="Working out your price"
            aria-live="polite"
            className="mt-7 rounded-[2px] bg-sand px-5 py-5 md:px-6"
          >
            <h2 className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>
              Working out your price
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink md:text-[14px]">
              {price.message}
            </p>
            <p className="mt-3 text-[14px] text-ink/80 md:text-[13px]">
              It appears here by itself. You can set your own price now, or wait for it.
            </p>
          </section>
        ) : (
          <section
            aria-label="Specialist pricing"
            className="mt-7 rounded-[2px] bg-sand px-5 py-5 md:px-6"
          >
            <h2 className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>Specialist pricing</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink md:text-[14px]">
              {price?.message ||
                'A pricing specialist will suggest a range for your bag, and we’ll email you.'}
            </p>
            <p className="mt-3 text-[14px] text-ink/80 md:text-[13px]">
              You can set your own price now, or wait for the suggestion.
            </p>
            {price?.market_asking && <MarketAsking market={price.market_asking} />}
          </section>
        )}

        {price?.status === 'ready' && askCents !== null && price.low && price.high && (
          <OutsideRange ask={askCents} low={price.low.amount} high={price.high.amount} />
        )}

        <Field
          label="Asking price (USD)"
          className="mt-7"
          error={problems.ask}
          hint={
            askCents !== null && feeBps !== null
              ? `Samwab’s fee ${feeBps / 100}% · you receive ${dollars(askCents - feeOn(askCents, feeBps))}`
              : undefined
          }
        >
          <TextInput
            className={cn(sellInput, 'font-mono')}
            inputMode="decimal"
            autoComplete="off"
            value={ask}
            onChange={(event) => setAsk(event.target.value)}
          />
        </Field>
        <Field
          label="Lowest price you’ll accept (USD)"
          className="mt-6"
          error={offers ? problems.floor : undefined}
          hint={
            offers
              ? 'Optional. Never shown to buyers. Offers below it are declined for you.'
              : 'Only used when buyers can make offers.'
          }
        >
          <TextInput
            className={cn(sellInput, 'font-mono')}
            inputMode="decimal"
            autoComplete="off"
            disabled={!offers}
            value={floor}
            onChange={(event) => setFloor(event.target.value)}
          />
        </Field>
        <TickBox
          className="mt-4"
          checked={offers}
          onChange={(event) => setOffers(event.target.checked)}
        >
          Let buyers make offers
        </TickBox>
      </SellBagFrame>
    </form>
  )
}

/** The recommended range: low, typical and high on a gold bar, with her price marked on it. */
function Range({ price, ask }: { price: Price; ask: number | null }) {
  const low = price.low?.amount ?? 0
  const high = price.high?.amount ?? 0
  const span = Math.max(1, high - low)
  const at = ask === null ? null : Math.min(1, Math.max(0, (ask - low) / span))
  const reasons = [price.message, ...price.reasons.map((reason) => reason.label)].filter(Boolean)
  return (
    <section
      aria-label="Recommended range"
      className="mt-7 rounded-[2px] bg-sand px-5 py-5 md:px-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>Recommended range</h2>
        <p className="text-[13px] text-ink/80 md:text-[12px]">A suggestion only</p>
      </div>
      <dl className="mt-5 grid grid-cols-3 font-mono">
        <div>
          <dt className={cn(monoLabel, 'tracking-[0.04em] text-ink/70')}>Low</dt>
          <dd className="mt-1 text-[16px] text-ink">{dollars(low)}</dd>
        </div>
        <div className="text-center">
          <dt className={cn(monoLabel, 'tracking-[0.04em] text-ink/70')}>Typical</dt>
          <dd className="mt-1 text-[19px] text-ink">{dollars(price.typical?.amount ?? 0)}</dd>
        </div>
        <div className="text-right">
          <dt className={cn(monoLabel, 'tracking-[0.04em] text-ink/70')}>High</dt>
          <dd className="mt-1 text-[16px] text-ink">{dollars(high)}</dd>
        </div>
      </dl>
      <div aria-hidden className="relative mt-5 h-[5px] bg-gold">
        {at !== null && (
          <span
            className="absolute -top-2.5 h-6 w-0.5 -translate-x-1/2 bg-ink"
            style={{ left: `${at * 100}%` }}
          />
        )}
      </div>
      {price.market_asking && <MarketAsking market={price.market_asking} />}
      {reasons.length > 0 && (
        <>
          <h3 className={cn(monoLabel, 'mt-6 tracking-[0.08em] text-ink/80')}>Why this range</h3>
          <ul className="mt-2 space-y-1.5 text-[15px] text-ink md:text-[14px]">
            {reasons.map((reason) => (
              <li key={reason} className="flex gap-2">
                <span aria-hidden>·</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}

/**
 * What sellers ask on eBay now, always under the service's own label: asking prices, never sales
 * (the ML team's rule, build E53).
 */
function MarketAsking({ market }: { market: NonNullable<Price['market_asking']> }) {
  return (
    <dl className="mt-5 border-t border-ink/15 pt-4">
      <dt className="text-[14px] text-ink/80 md:text-[13px]">{market.label}</dt>
      <dd className="mt-1 font-mono text-[15px] text-ink md:text-[14px]">
        {dollars(market.low.amount)} – {dollars(market.high.amount)}
      </dd>
    </dl>
  )
}

function OutsideRange({ ask, low, high }: { ask: number; low: number; high: number }) {
  if (ask > high) {
    return (
      <div className="mt-6">
        <Notice>
          {dollars(ask)} is above the range for this bag. It may take longer to sell. You can still
          list it at this price.
        </Notice>
      </div>
    )
  }
  if (ask < low) {
    return (
      <div className="mt-6">
        <Notice>
          {dollars(ask)} is below the range for this bag. You can still list it at this price.
        </Notice>
      </div>
    )
  }
  return null
}
