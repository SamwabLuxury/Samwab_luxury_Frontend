import { useId, useState, type FormEvent } from 'react'
import type { Product } from '@/features/catalog'
import { fromMoney, isApiError } from '@/shared/api'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { paths, routes } from '@/shared/config'
import { Link } from '@/shared/router'
import { Button, buttonStyles, Media, Sheet, TextInput } from '@/shared/ui'
import type { ConversationDto } from '../api/offersApi'
import { offerOutcome, when, type OfferOutcome } from '../lib/outcome'
import { suggestedOffers } from '../lib/suggestions'
import { offersService } from '../model/useConversation'

const mono = 'font-mono text-[13px] text-ink'
const label = 'text-[10px] font-medium tracking-[0.16em] text-ink uppercase'

interface Props {
  product: Product
  minimum: number
  conversation: ConversationDto | null
  /** Start on the form even with an offer on file ("Offer again"). */
  startOver?: boolean
  onClose: () => void
  onChange: (next: ConversationDto) => void
  onBuy: () => void
  onPay: () => void
}

/**
 * The offer panel (F34, Figma 03 · Make an offer): down the right on computers, rising from the
 * bottom on phones. Make an offer, below the smallest offer, offer sent, accepted (pay within
 * 24 hours), declined, no answer, sold to someone else.
 */
export function OfferSheet({
  product,
  minimum,
  conversation,
  startOver = false,
  onClose,
  onChange,
  onBuy,
  onPay,
}: Props) {
  const [againForm, setAgainForm] = useState(startOver)
  const outcome = offerOutcome(conversation, product.status === 'sold')
  const showForm = outcome === 'none' || againForm

  const title = showForm
    ? 'Make an offer'
    : {
        none: 'Make an offer',
        open: conversation?.latest_offer?.mine ? 'Offer sent' : 'The seller countered',
        accepted: 'Offer accepted',
        declined: 'The seller passed',
        closed: 'Your offer has closed',
        sold: 'Your offer has closed',
      }[outcome]

  return (
    <Sheet title={title} onClose={onClose} side="right">
      <PieceLine product={product} />
      {showForm ? (
        <OfferForm
          product={product}
          minimum={minimum}
          onSent={(next) => {
            setAgainForm(false)
            onChange(next)
          }}
        />
      ) : (
        <Outcome
          outcome={outcome}
          product={product}
          conversation={conversation!}
          onClose={onClose}
          onChange={onChange}
          onAgain={() => setAgainForm(true)}
          onBuy={onBuy}
          onPay={onPay}
        />
      )}
    </Sheet>
  )
}

function PieceLine({ product }: { product: Product }) {
  return (
    <div className="flex items-center gap-4">
      <Media asset={product.image} className="size-16 shrink-0 rounded-[2px]" />
      <div>
        <p className="text-[13px] text-ink">{product.designer}</p>
        <p className="font-serif text-[30px] leading-tight text-ink">{product.name}</p>
        <p className="text-[12px] text-ink/80">
          {[product.grade, product.passportNumber && `Nº ${product.passportNumber}`]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
    </div>
  )
}

function OfferForm({
  product,
  minimum,
  onSent,
}: {
  product: Product
  minimum: number
  onSent: (next: ConversationDto) => void
}) {
  const recent =
    product.fairPrice.low < product.price || product.fairPrice.high !== product.price
      ? product.fairPrice
      : null
  const suggestions = suggestedOffers(product.price, minimum, recent)
  const [picked, setPicked] = useState<number | null>(suggestions[0]?.amount ?? null)
  const [own, setOwn] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [key] = useState(() => crypto.randomUUID())
  const ownId = useId()
  const noteId = useId()

  const typed = own.trim() ? Number(own.replace(/[$,\s]/g, '')) : null
  const amount = typed ?? picked
  const tooLow = typed !== null && Number.isFinite(typed) && typed < minimum
  const tooHigh = typed !== null && Number.isFinite(typed) && typed >= product.price
  const valid = amount !== null && Number.isFinite(amount) && amount >= minimum && !tooHigh
  const [answerBy] = useState(() => when(new Date(Date.now() + 86_400_000).toISOString()))

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!valid || amount === null) return
    setBusy(true)
    setProblem(null)
    try {
      let next = await offersService.make(product.id, Math.round(amount * 100), key)
      if (note.trim()) {
        const message = await offersService.send(next.id, note.trim())
        next = { ...next, messages: [...next.messages, message] }
      }
      onSent(next)
    } catch (error) {
      setProblem(
        isApiError(error) ? error.message : 'Not sent. Check your connection and try again.',
      )
      setBusy(false)
    }
  }

  return (
    <form onSubmit={send} className="mt-6">
      <p className="text-[13px] text-ink/80">
        Asking {formatPrice(product.price)}.
        {recent &&
          ` Recent ${[product.grade, product.name].filter(Boolean).join(' ')} sales: ${formatPrice(recent.low)} – ${formatPrice(recent.high)}.`}{' '}
        Pick an amount or write your own.
      </p>
      {suggestions.length > 0 && (
        <div
          role="radiogroup"
          aria-label="Suggested offers"
          className="mt-5 grid gap-3 sm:grid-cols-3"
        >
          {suggestions.map((each) => {
            const on = typed === null && picked === each.amount
            return (
              <button
                key={each.amount}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setPicked(each.amount)
                  setOwn('')
                }}
                className={cn(
                  'rounded-[2px] border bg-cream p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2',
                  on ? 'border-2 border-ink p-[11px]' : 'border-ink/40',
                )}
              >
                <span className={cn(mono, 'block')}>{formatPrice(each.amount)}</span>
                <span className="mt-1 block text-[12px] text-ink/80">{each.label}</span>
              </button>
            )
          })}
        </div>
      )}

      <label htmlFor={ownId} className={cn(label, 'mt-6 block')}>
        Or your own amount (USD)
      </label>
      <TextInput
        id={ownId}
        inputMode="decimal"
        autoComplete="off"
        placeholder={`e.g. ${roundExample(product.price, minimum)}`}
        value={own}
        aria-invalid={tooLow || tooHigh}
        aria-describedby={`${ownId}-hint`}
        className={cn('mt-2 font-mono', (tooLow || tooHigh) && 'border-danger')}
        onChange={(event) => setOwn(event.target.value)}
      />
      <p
        id={`${ownId}-hint`}
        className={cn('mt-2 text-[12px]', tooLow || tooHigh ? 'text-danger' : 'text-ink/80')}
      >
        {tooHigh
          ? `That’s the price or more. Buy it at ${formatPrice(product.price)} instead.`
          : `Offers start at ${formatPrice(minimum)} for this piece.${tooLow ? ' Lower offers are not sent to the seller.' : ''}`}
      </p>

      <label htmlFor={noteId} className={cn(label, 'mt-6 block')}>
        A note to the seller (optional)
      </label>
      <TextInput
        id={noteId}
        maxLength={500}
        autoComplete="off"
        className="mt-2"
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />

      <ul className="mt-6 space-y-1 rounded-[2px] bg-sand/80 p-4 text-[13px] text-ink/80">
        <li>· Nothing is charged now.</li>
        <li>· The seller answers by {answerBy}.</li>
        <li>
          · If they accept, you have 24 h to pay{' '}
          {valid && amount ? formatPrice(amount) : 'your offer'}.
        </li>
        <li>· Until then the piece stays for sale. Anyone can still buy it.</li>
      </ul>

      {problem && (
        <p role="alert" className="mt-4 text-[13px] text-danger">
          {problem}
        </p>
      )}
      <Button type="submit" className="mt-5 h-12 w-full" disabled={!valid || busy}>
        {valid && amount ? `Send offer of ${formatPrice(amount)}` : 'Send offer'}
      </Button>
    </form>
  )
}

function roundExample(price: number, minimum: number) {
  const example = Math.floor((price * 0.97) / 50) * 50
  return (example >= minimum ? example : minimum).toLocaleString('en-US')
}

function Row({ name, value, big = false }: { name: string; value: string; big?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-line py-4">
      <dt className="text-[14px] text-ink">{name}</dt>
      <dd className={cn('font-mono text-ink', big ? 'text-[28px]' : 'text-[14px]')}>{value}</dd>
    </div>
  )
}

function Outcome({
  outcome,
  product,
  conversation,
  onClose,
  onChange,
  onAgain,
  onBuy,
  onPay,
}: {
  outcome: OfferOutcome
  product: Product
  conversation: ConversationDto
  onClose: () => void
  onChange: (next: ConversationDto) => void
  onAgain: () => void
  onBuy: () => void
  onPay: () => void
}) {
  const offer = conversation.latest_offer!
  const amount = formatPrice(fromMoney(offer.amount))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function withdraw() {
    setBusy(true)
    setProblem(null)
    try {
      onChange(await offersService.withdraw(offer.id))
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'That didn’t go through. Try again.')
    } finally {
      setBusy(false)
    }
  }

  const twoButtons = 'mt-6 grid grid-cols-2 gap-3'
  if (outcome === 'open') {
    return (
      <div className="mt-6">
        <dl>
          <Row name={offer.mine ? 'Your offer' : 'The seller’s counter'} value={amount} big />
          <Row name="Asking" value={formatPrice(product.price)} />
          <Row name="Answer by" value={when(offer.expires_at)} />
        </dl>
        <p className="mt-4 text-[13px] text-ink/80">
          {offer.mine
            ? 'We’ll email you the answer. You can withdraw the offer until the seller answers.'
            : 'Answer it on the offer’s page: accept, counter or decline.'}
        </p>
        {problem && (
          <p role="alert" className="mt-3 text-[13px] text-danger">
            {problem}
          </p>
        )}
        <div className={twoButtons}>
          {offer.can_withdraw ? (
            <Button
              variant="outline"
              className="h-12"
              disabled={busy}
              onClick={() => void withdraw()}
            >
              Withdraw offer
            </Button>
          ) : (
            <Link
              to={paths.conversation(conversation.id)}
              className={buttonStyles({ variant: 'outline', className: 'h-12' })}
            >
              Open the offer
            </Link>
          )}
          <Button className="h-12" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    )
  }
  if (outcome === 'accepted') {
    const reservation = conversation.reservation!
    const agreed = formatPrice(fromMoney(reservation.amount))
    return (
      <div className="mt-6">
        <p className="font-serif text-[34px] leading-tight text-ink">It’s yours at {agreed}.</p>
        <p className="mt-3 text-[14px] text-ink/80">
          The seller accepted. This price is held for you until {when(reservation.pay_by)}. After
          that the piece goes back on sale at {formatPrice(product.price)}.
        </p>
        <dl className="mt-4">
          <Row name="Agreed price" value={agreed} />
          <Row name="Pay by" value={when(reservation.pay_by)} />
        </dl>
        <Button className="mt-6 h-12 w-full" onClick={onPay}>
          Pay {agreed}
        </Button>
        <p className="mt-3 text-[12px] text-ink/80">
          Sales tax is shown at checkout. Full refund if a check fails.
        </p>
      </div>
    )
  }
  if (outcome === 'declined') {
    return (
      <div className="mt-6">
        <p className="font-serif text-[34px] leading-tight text-ink">
          The seller passed on {amount}.
        </p>
        <p className="mt-4 text-[13px] text-ink/80">Nothing was charged.</p>
        <div className={twoButtons}>
          <Button variant="outline" className="h-12" onClick={onAgain}>
            Offer again
          </Button>
          <Button className="h-12" onClick={onBuy}>
            Buy at {formatPrice(product.price)}
          </Button>
        </div>
      </div>
    )
  }
  if (outcome === 'sold') {
    return (
      <div className="mt-6">
        <p className="font-serif text-[34px] leading-tight text-ink">
          The {product.name} has found its owner.
        </p>
        <p className="mt-4 text-[14px] text-ink/80">
          Another buyer bought it before the seller answered. Your offer has closed and nothing was
          charged.
        </p>
        <Link
          to={routes.shop}
          className={buttonStyles({ variant: 'outline', className: 'mt-6 h-12 w-full' })}
        >
          Shop similar pieces
        </Link>
      </div>
    )
  }
  return (
    <div className="mt-6">
      <p className="font-serif text-[34px] leading-tight text-ink">
        {offer.status === 'withdrawn'
          ? 'You withdrew your offer.'
          : `No answer by ${when(offer.expires_at)}.`}
      </p>
      <p className="mt-4 text-[14px] text-ink/80">
        Your offer of {amount} has closed. Nothing was charged. You can offer again or buy at the
        asking price.
      </p>
      <div className={twoButtons}>
        <Button variant="outline" className="h-12" onClick={onAgain}>
          Offer again
        </Button>
        <Button className="h-12" onClick={onBuy}>
          Buy now
        </Button>
      </div>
    </div>
  )
}
