import { useQuery } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link } from '@/shared/router'
import { buttonStyles } from '@/shared/ui'
import type { SellStatus, Submission } from '../api/sellApi'
import { SellBagFrame, StepHeading, chapterLabel, monoLabel } from '../components/SellBagFrame'
import { linkStyle } from '../components/SellParts'
import { dollars } from '../lib/steps'
import { sellService } from '../model/service'
import { useAcceptedDraft } from '../model/useAcceptedDraft'

/** A sample price for reading the fee when there is no typical price yet. */
const SAMPLE_CENTS = 100_000

/**
 * S20 "How do you want to sell?" (chapter V): consign it, or sell it to Samwab. Buying bags
 * outright isn't offered yet (D138), so that card shows the Figma's "Not available" state.
 */
export function HowPage() {
  const found = useAcceptedDraft(4)
  if (!found.submission) return found.page
  return <How submission={found.submission} status={found.status} />
}

function How({ submission, status }: { submission: Submission; status: SellStatus }) {
  const typical = status.price?.typical?.amount ?? null
  const preview = useQuery(`sell-preview:${submission.id}:${typical ?? SAMPLE_CENTS}`, (signal) =>
    sellService.payoutPreview(submission.id, typical ?? SAMPLE_CENTS, signal),
  )
  const fee = preview.data ? `${preview.data.fee_bps / 100}%` : '25%'
  return (
    <SellBagFrame
      chapter={4}
      actions={
        <>
          <Link
            to={paths.sellBagPrice(submission.id)}
            className={buttonStyles({ className: 'h-12 flex-1 px-6 lg:flex-none' })}
          >
            Continue with consign
          </Link>
          <Link to={paths.sellBagCheck(submission.id)} className={linkStyle}>
            Back
          </Link>
        </>
      }
    >
      <StepHeading
        label={chapterLabel(4)}
        title="How do you want to sell?"
        intro="Money now, or more money when it sells. Here’s what each pays and when."
      />
      <fieldset className="mt-7">
        <legend className="sr-only">How you sell it</legend>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer flex-col rounded-[3px] border border-ink bg-white p-5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink md:p-6">
            <span className="flex items-center justify-between">
              <span className={cn(monoLabel, 'tracking-[0.08em] text-ink/80')}>Consign</span>
              <input
                type="radio"
                name="how"
                defaultChecked
                className="size-5 accent-espresso"
                aria-describedby="consign-pays"
              />
            </span>
            <span className="mt-3 font-serif text-[26px] leading-tight text-ink">
              List it with us
            </span>
            <span className="mt-3 font-mono text-[26px] leading-none text-ink" aria-live="polite">
              {typical === null
                ? 'You set the price'
                : preview.data
                  ? `about ${dollars(Math.round(preview.data.you_receive.amount / 10_000) * 10_000)}`
                  : ' '}
            </span>
            <span id="consign-pays" className="mt-3 text-[14px] leading-relaxed text-ink/80">
              {typical === null
                ? `You receive your price after our ${fee} fee, taken only when it sells.`
                : `What you’d receive if it sells at the typical price of ${dollars(typical)}, after our ${fee} fee. You set the price.`}
            </span>
            <dl className="mt-4 border-t border-line text-[14px]">
              {[
                ['Price', 'You set it'],
                ['Fee', `${fee}, only when it sells`],
                ['Paid', 'After the buyer’s return window'],
                ['Best for', 'The highest price'],
              ].map(([term, value]) => (
                <div key={term} className="flex justify-between gap-4 border-b border-line py-2.5">
                  <dt className="text-ink/70">{term}</dt>
                  <dd className="text-right text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </label>
          <label className="flex cursor-not-allowed flex-col rounded-[3px] border border-line p-5 md:p-6">
            <span className="flex items-center justify-between">
              <span className={cn(monoLabel, 'tracking-[0.08em] text-muted')}>Sell to Samwab</span>
              <input
                type="radio"
                name="how"
                disabled
                className="size-5"
                aria-describedby="buyout-note"
              />
            </span>
            <span className="mt-3 font-serif text-[26px] leading-tight text-muted">
              Sell it to us now
            </span>
            <span className="mt-3 font-mono text-[26px] leading-none text-muted">
              Not available
            </span>
            <span id="buyout-note" className="mt-3 text-[14px] leading-relaxed text-muted">
              We can’t make an instant offer for this bag right now. You can still list it with us.
            </span>
          </label>
        </div>
      </fieldset>
      <p className="mt-5 text-[14px] text-ink/80 md:text-[13px]">
        Our offer is lower than consigning would pay, because we hold the bag with our own money
        until it resells.
      </p>
    </SellBagFrame>
  )
}
