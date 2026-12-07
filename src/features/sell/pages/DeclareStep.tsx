import { useState } from 'react'
import { Link } from '@/shared/router'
import { ProductCard } from '@/features/catalog'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { buttonStyles, Eyebrow, Pill, StepList, TextLink } from '@/shared/ui'
import { StepFooter, StepHeader } from '../components/StepChrome'
import { photoSlots } from '../data/sell.data'
import { draftToProduct } from '../lib/listing'
import { useSellDraft } from '../model/draft'

const declarations = [
  'This piece is mine to sell.',
  'As far as I know, it is authentic.',
  'What I’ve told you about its condition and history is true.',
  'I agree to the Terms of sale for this piece.',
] as const

const nextSteps = [
  { title: 'Listed today', body: 'Buyers can see it in the next drop.' },
  { title: 'A buyer pays in full', body: 'We tell you at once.' },
  { title: 'Bring it in', body: 'To Vault 1 within 5 business days, with your own courier.' },
] as const

const pendingBadge = <Pill variant="pending">Verification pending</Pill>

function BuyerPreview() {
  const { draft } = useSellDraft()
  return (
    <div>
      <p className="mb-1.5 text-[10px] text-muted">How buyers see it</p>
      <ProductCard
        product={draftToProduct(draft)}
        href={paths.sellStep('piece')}
        badge={pendingBadge}
      />
    </div>
  )
}

/** Step V: the listing as buyers will see it, the seller's own declaration, then list it. */
export function DeclareStep() {
  const { draft } = useSellDraft()
  const [agreed, setAgreed] = useState<readonly string[]>([])
  const { piece, price, condition } = draft
  const marks = Object.keys(condition.marks)

  const rows = [
    {
      label: 'The piece',
      value: `${piece.house} ${piece.model} · ${piece.size} · ${piece.colour.toLowerCase()} ${piece.material.toLowerCase()} · ${condition.yearBought}`,
      step: 'piece',
    },
    {
      label: 'Photographs',
      value: `${draft.photos.length} of ${photoSlots.length}`,
      step: 'photographs',
    },
    {
      label: 'Condition',
      value: `${marks.length ? marks.join(', ').toLowerCase() : 'no marks noted'} · ${condition.repairs === 'none' ? 'no repairs' : 'repaired'}`,
      step: 'condition',
    },
    {
      label: 'Proof it’s yours',
      value: piece.inclusions.includes('Authenticity card') ? 'Authenticity card' : 'To add',
      step: 'condition',
    },
    { label: 'Asking price', value: formatPrice(price.asking), step: 'price', mono: true },
    {
      label: 'Lowest you’ll accept',
      value: `${formatPrice(price.minimum)} · hidden from buyers`,
      step: 'price',
      mono: true,
    },
    { label: 'You receive', value: 'Shown once the fee is set', step: 'price' },
    { label: 'Paid to', value: 'Bank ··· 0912', step: 'price' },
  ] as const

  return (
    <>
      <StepHeader
        step="declare"
        title="Check it, then list it."
        intro="This is your listing as buyers will see it. Nothing moves until a buyer pays in full."
      />

      <div className="mt-6 grid items-start gap-5 md:grid-cols-[1fr_200px]">
        <ul className="divide-y divide-line rounded-[2px] border border-line bg-white text-[11px]">
          {rows.map((row) => (
            <li
              key={row.label}
              className="grid grid-cols-[120px_1fr_auto] items-baseline gap-3 px-4 py-2.5"
            >
              <span className="text-muted">{row.label}</span>
              <span className={'mono' in row ? 'font-mono text-ink' : 'text-ink'}>{row.value}</span>
              <TextLink to={paths.sellStep(row.step)} className="text-[10px]">
                Change
              </TextLink>
            </li>
          ))}
        </ul>
        <BuyerPreview />
      </div>

      <fieldset className="mt-6 border-t border-line pt-5">
        <legend className="sr-only">Your declaration</legend>
        <p className="text-xs font-medium text-ink">Your declaration</p>
        <p className="mt-1 text-[10px] text-muted">
          Tick each one yourself. Nothing here is ticked for you.
        </p>
        <div className="mt-3 space-y-2">
          {declarations.map((item) => (
            <label
              key={item}
              className="flex cursor-pointer items-center gap-2.5 text-[11px] text-ink"
            >
              <input
                type="checkbox"
                checked={agreed.includes(item)}
                onChange={() =>
                  setAgreed((current) =>
                    current.includes(item) ? current.filter((x) => x !== item) : [...current, item],
                  )
                }
                className="size-4 accent-espresso"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      <section className="mt-6 border-t border-line pt-5">
        <p className="text-xs font-medium text-ink">What happens next</p>
        <ol className="mt-3 grid gap-4 sm:grid-cols-3">
          {nextSteps.map((step, index) => (
            <li key={step.title} className="text-[11px]">
              <span className="font-mono text-[10px] text-gold">{index + 1}</span>
              <span className="block text-ink">{step.title}</span>
              <span className="block text-muted">{step.body}</span>
            </li>
          ))}
        </ol>
      </section>

      <StepFooter
        step="declare"
        back={{ label: 'Back to price', to: paths.sellStep('price') }}
        continueLabel="List it"
        next={paths.sellStep('listed')}
        disabled={agreed.length < declarations.length}
        hint={agreed.length < declarations.length ? 'Tick all four to list' : undefined}
      />
    </>
  )
}

/** Step VI: listed, and the road from here to being paid. */
export function ListedStep() {
  const [listedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
  )
  return (
    <div className="grid items-start gap-10 md:grid-cols-[1fr_220px]">
      <div>
        <Eyebrow>Listed · {listedOn}</Eyebrow>
        <h1 className="mt-3 font-serif text-5xl leading-tight font-normal tracking-tight">
          Listed. Now we wait for the right buyer.
        </h1>
        <div className="mt-3">{pendingBadge}</div>
        <p className="mt-3 text-xs text-ink/80">
          Nothing moves until a buyer pays in full. Then you have 5 business days to bring it in.
        </p>
        <StepList
          className="mt-6"
          steps={[
            { id: 'listed', label: 'Listed', caption: `Today, ${listedOn}`, state: 'current' },
            {
              id: 'matched',
              label: 'Matched',
              caption: 'A buyer pays in full; we tell you at once',
              state: 'upcoming',
            },
            {
              id: 'bring',
              label: 'Bring it in',
              caption: 'Vault 1 within 5 business days, by your courier',
              state: 'upcoming',
            },
            {
              id: 'checked',
              label: 'Checked',
              caption: 'Received, authenticated, graded',
              state: 'upcoming',
            },
            {
              id: 'delivered',
              label: 'Delivered',
              caption: 'Then the buyer’s return window',
              state: 'upcoming',
            },
            {
              id: 'paid',
              label: 'Paid',
              caption: 'Within 7 days after the window closes',
              state: 'upcoming',
            },
          ]}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={routes.sell} className={buttonStyles({ className: 'h-10 px-5' })}>
            Go to Listings
          </Link>
          <Link
            to={paths.sellStep('piece')}
            className={buttonStyles({ variant: 'outline', className: 'h-10 px-5' })}
          >
            Send another piece
          </Link>
        </div>
      </div>
      <BuyerPreview />
    </div>
  )
}
