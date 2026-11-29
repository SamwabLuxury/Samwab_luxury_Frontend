import { paths } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Card, DescriptionList, Field, Media, Seal, TextInput, TextLink } from '@/shared/ui'
import { PriceChart } from '../components/PriceChart'
import { StepFooter, StepHeader } from '../components/StepChrome'
import { recentSales, sampleThumb } from '../data/sell.data'
import { comparePrice } from '../lib/pricing'
import { useSellDraft } from '../model/draft'

const toNumber = (value: string) => Number(value.replace(/[^\d]/g, '')) || 0

/** Step IV: the seller sets an asking price and a hidden minimum, against recent sales. */
export function PriceStep() {
  const { draft, update } = useSellDraft()
  const { asking, minimum } = draft.price
  const { piece } = draft
  const comparison = comparePrice(asking, recentSales)
  const valid = asking > 0 && minimum > 0 && minimum <= asking

  return (
    <>
      <StepHeader
        step="price"
        title="Set your price."
        intro="You decide what it sells for. Here is how your prices compare with recent sales of the same piece."
      />

      <Card className="mt-6 p-5">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <Media asset={sampleThumb} className="size-10 shrink-0" />
          <div className="flex-1 text-[11px]">
            <p className="text-ink">
              {piece.model}, {piece.size}, {piece.colour.toLowerCase()}{' '}
              {piece.material.split(' ')[0]?.toLowerCase()}
            </p>
            <p className="text-[10px] text-muted">
              Compared with sales of the same model, size and grade
            </p>
          </div>
          <Seal caption="Grade" value="Excellent" size="sm" />
          <span className="rounded-full bg-sand px-3 py-1 text-[10px]">Last 90 days</span>
        </div>

        <h2 className="mt-4 font-serif text-2xl">
          {comparison.below === comparison.total
            ? 'Higher than every recent sale.'
            : `Higher than ${comparison.below} of ${comparison.total} recent sales.`}
        </h2>
        <p className="text-[11px] text-muted">
          Recent sales of this piece ran from {formatPrice(comparison.low)} to{' '}
          {formatPrice(comparison.high)}. Yours sits{' '}
          {comparison.position === 'above'
            ? 'just above'
            : comparison.position === 'below'
              ? 'below'
              : 'at'}{' '}
          the middle.
        </p>
        <div className="mt-4">
          <PriceChart
            sales={recentSales}
            asking={asking}
            minimum={minimum}
            middle={comparison.middle}
          />
        </div>
        <p className="mt-3 flex items-center justify-between text-[10px] text-muted">
          Type below to change your prices. Based on {recentSales.length} sales · illustrative
          figures.
          <TextLink to={paths.trust('grading')}>How we choose sales</TextLink>
        </p>
      </Card>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Asking price (USD)" hint="What buyers see on the piece page.">
          <TextInput
            inputMode="numeric"
            value={formatPrice(asking)}
            onChange={(event) =>
              update('price', { ...draft.price, asking: toNumber(event.target.value) })
            }
          />
        </Field>
        <Field
          label="Lowest you’ll accept (USD)"
          hint="Never shown to buyers. Offers and bids under it don’t reach you."
        >
          <TextInput
            inputMode="numeric"
            value={formatPrice(minimum)}
            onChange={(event) =>
              update('price', { ...draft.price, minimum: toNumber(event.target.value) })
            }
          />
        </Field>
      </div>
      {!valid && (
        <p role="alert" className="mt-2 text-[11px] text-red-800">
          Your minimum can’t be above your asking price.
        </p>
      )}

      <DescriptionList
        monoValues
        className="mt-5 rounded-[2px] border border-line bg-white px-4"
        items={[
          { label: 'If it sells at your asking price', value: 'Shown once the fee is set' },
          { label: 'If you accept your minimum', value: 'Shown once the fee is set' },
          { label: 'When you’re paid', value: '7 days after the buyer’s return window closes' },
        ]}
      />
      <p className="mt-3 text-[10px] text-muted">
        Your price is yours. We never lower it. At day 30 and day 60 we may suggest a change; if you
        don’t reply, nothing changes.
      </p>

      <StepFooter
        step="price"
        back={{ label: 'Back to condition', to: paths.sellStep('condition') }}
        continueLabel="Continue to declare and list"
        disabled={!valid}
      />
    </>
  )
}
