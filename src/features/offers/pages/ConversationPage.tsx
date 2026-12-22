import { useState, type FormEvent } from 'react'
import { useBag } from '@/features/bag'
import { findProduct, getListing, toProduct } from '@/features/catalog'
import { fromMoney, isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Link, notFound, useNavigate, useParams } from '@/shared/router'
import {
  Button,
  buttonStyles,
  DescriptionList,
  Eyebrow,
  Field,
  Section,
  TextInput,
} from '@/shared/ui'
import type { ConversationDto, MessageDto, OfferDto } from '../api/offersApi'
import { offersService, useConversation } from '../model/useConversation'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

function when(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

const CLOSED: Record<string, string> = {
  accepted: 'accepted',
  countered: 'countered',
  declined: 'declined',
  auto_declined: 'declined',
  withdrawn: 'withdrawn',
  expired: 'past its time',
}

/**
 * One offer conversation (F33, backend E44/E66), at the address the offer emails link to. The
 * seller accepts, counters or declines a buyer's offer; the buyer answers a counter, withdraws,
 * or pays once it's accepted. Styled after the Figma's "Review offer".
 */
export function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>()
  const query = useConversation(conversationId ?? '')
  const [latest, setLatest] = useState<ConversationDto | null>(null)
  if (query.status === 'error' && isApiError(query.error) && query.error.status === 404) notFound()
  const conversation = latest ?? query.data

  if (!conversation) {
    return (
      <Section spacing="sm">
        <p role="status" className="text-sm text-muted">
          {query.status === 'error'
            ? 'We couldn’t load this offer. Refresh to try again.'
            : 'Loading…'}
        </p>
      </Section>
    )
  }
  const seller = conversation.role === 'seller'

  return (
    <Section spacing="sm">
      {/* Phones: the bag, then the offer, then the messages. Desktop: the offer on the right. */}
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-x-16 md:gap-y-0">
        <div className="md:col-start-1 md:row-start-1">
          <Eyebrow>{seller ? 'An offer on your bag' : 'Your offer'}</Eyebrow>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">
            {conversation.listing.title}
          </h1>
          <p className="mt-2 font-mono text-[12px] text-muted">
            Listed at {formatPrice(fromMoney(conversation.listing.ask))}
          </p>
          {conversation.listing.photo_url && (
            <img
              src={conversation.listing.photo_url}
              alt={conversation.listing.title}
              className="mt-6 aspect-square w-full max-w-md bg-sand object-cover"
            />
          )}
        </div>
        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <OfferPanel conversation={conversation} onAnswered={setLatest} />
        </div>
        <div className="md:col-start-1 md:row-start-2">
          <Thread
            conversation={conversation}
            onSent={(message) =>
              setLatest({ ...conversation, messages: [...conversation.messages, message] })
            }
          />
        </div>
      </div>
    </Section>
  )
}

function OfferPanel({
  conversation,
  onAnswered,
}: {
  conversation: ConversationDto
  onAnswered: (next: ConversationDto) => void
}) {
  const offer = conversation.latest_offer
  const seller = conversation.role === 'seller'
  const ask = fromMoney(conversation.listing.ask)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const [countering, setCountering] = useState(false)
  const [amount, setAmount] = useState('')
  const { add } = useBag()
  const navigate = useNavigate()

  async function act(run: () => Promise<ConversationDto>) {
    setBusy(true)
    setProblem(null)
    try {
      onAnswered(await run())
      setCountering(false)
      setAmount('')
    } catch (error) {
      setProblem(
        isApiError(error)
          ? error.message
          : 'That didn’t go through. Check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  function sendCounter(event: FormEvent) {
    event.preventDefault()
    const dollars = Number(amount.replace(/[$,\s]/g, ''))
    if (!offer || !Number.isFinite(dollars) || dollars < 1) {
      setProblem('Type your counter in dollars, like 4,600.')
      return
    }
    void act(() => offersService.counter(offer.id, Math.round(dollars * 100)))
  }

  async function payNow() {
    setBusy(true)
    setProblem(null)
    try {
      const product = live
        ? toProduct(await getListing(conversation.listing.id))
        : findProduct(conversation.listing.id)
      if (!product) throw new Error('missing')
      add(product)
      navigate(routes.checkout)
    } catch {
      setProblem('We couldn’t open checkout. Try again.')
      setBusy(false)
    }
  }

  const reservation = conversation.reservation
  return (
    <aside
      aria-label="The offer"
      className="border-y border-line py-6 md:border-y-0 md:border-l md:py-0 md:pl-10"
    >
      {reservation ? (
        <Reserved conversation={conversation} onPay={() => void payNow()} busy={busy} />
      ) : offer ? (
        <>
          <p className="text-[11px] text-muted">{headline(offer, seller)}</p>
          <p className="mt-1 font-serif text-5xl leading-none text-ink">
            {formatPrice(fromMoney(offer.amount))}
          </p>
          <p className="mt-2 text-[11px] text-muted">
            {offer.status === 'open'
              ? offer.mine
                ? `Waiting for ${seller ? 'the buyer' : 'the seller'} until ${when(offer.expires_at)}.`
                : `Open until ${when(offer.expires_at)}.`
              : `This offer is ${CLOSED[offer.status] ?? 'closed'}. It stays listed at ${formatPrice(ask)}.`}
          </p>

          {seller && offer.you_receive && (
            <DescriptionList
              monoValues
              className="mt-5 border-y border-line"
              items={[
                { label: 'Offer', value: formatPrice(fromMoney(offer.amount)) },
                {
                  label: 'Samwab’s fee (25%)',
                  value: formatPrice(fromMoney(offer.amount) - fromMoney(offer.you_receive)),
                },
                { label: 'You’d receive', value: formatPrice(fromMoney(offer.you_receive)) },
              ]}
            />
          )}

          {offer.can_accept && (
            <div className="mt-5 rounded-[2px] bg-sand/80 p-4">
              <Eyebrow tone="ink">If you accept</Eyebrow>
              <p className="mt-2 text-[12px] text-ink/80">
                {seller
                  ? 'It’s reserved for the buyer at this price for 24 hours while they pay. You’re paid after the buyer’s return window.'
                  : 'It’s reserved for you at this price for 24 hours. Pay within that time, or it goes back on sale.'}
              </p>
            </div>
          )}

          {problem && (
            <p role="alert" className="mt-4 text-[13px] text-danger">
              {problem}
            </p>
          )}

          {(offer.can_accept || offer.can_decline) && !countering && (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <Button
                className="h-11"
                disabled={busy}
                onClick={() => void act(() => offersService.accept(offer.id))}
              >
                Accept {formatPrice(fromMoney(offer.amount))}
              </Button>
              <Button
                variant="outline"
                className="h-11"
                disabled={busy}
                onClick={() => void act(() => offersService.decline(offer.id))}
              >
                Decline
              </Button>
            </div>
          )}
          {offer.can_counter && !countering && (
            <Button
              variant="link"
              className="mt-3 h-10 w-full"
              disabled={busy}
              onClick={() => setCountering(true)}
            >
              Make a counter-offer
            </Button>
          )}
          {countering && (
            <form className="mt-5" onSubmit={sendCounter}>
              <Field
                label="Your counter (USD)"
                hint={
                  seller
                    ? 'Not below your lowest price. They have 24 hours to answer.'
                    : 'The seller has 24 hours to answer.'
                }
              >
                <TextInput
                  inputMode="decimal"
                  autoComplete="off"
                  className="font-mono"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </Field>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button type="submit" className="h-11" disabled={busy}>
                  Send counter
                </Button>
                <Button variant="outline" className="h-11" onClick={() => setCountering(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
          {offer.can_withdraw && (
            <Button
              variant="outline"
              className="mt-5 h-11 w-full"
              disabled={busy}
              onClick={() => void act(() => offersService.withdraw(offer.id))}
            >
              Withdraw my offer
            </Button>
          )}
          {seller && offer.can_decline && (
            <p className="mt-3 text-[11px] text-muted">
              Declining keeps it listed at {formatPrice(ask)}.
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">No offer yet.</p>
      )}
      <Link
        to={seller ? routes.sell : paths.piece(conversation.listing.id)}
        className={cn(buttonStyles({ variant: 'link' }), 'mt-6 h-10 px-0')}
      >
        {seller ? 'Back to your desk' : 'See the piece'}
      </Link>
    </aside>
  )
}

function headline(offer: OfferDto, seller: boolean) {
  if (offer.mine) return offer.from_party === 'seller' ? 'You countered' : 'You offered'
  if (seller) return 'A buyer offers'
  return 'The seller countered'
}

function Reserved({
  conversation,
  onPay,
  busy,
}: {
  conversation: ConversationDto
  onPay: () => void
  busy: boolean
}) {
  const reservation = conversation.reservation!
  const amount = formatPrice(fromMoney(reservation.amount))
  if (conversation.role === 'seller') {
    return (
      <>
        <p className="text-[11px] text-muted">Accepted</p>
        <p className="mt-1 font-serif text-5xl leading-none text-ink">{amount}</p>
        <p className="mt-3 text-[13px] text-ink/80">
          Reserved for the buyer until {when(reservation.pay_by)}. If they don’t pay by then, it
          goes back on sale and we tell you.
        </p>
      </>
    )
  }
  return (
    <>
      <p className="text-[11px] text-muted">Accepted</p>
      <p className="mt-1 font-serif text-5xl leading-none text-ink">{amount}</p>
      <p className="mt-3 text-[13px] text-ink/80">
        It’s reserved for you at {amount}. Pay by {when(reservation.pay_by)}, or it goes back on
        sale. You pay {amount} at checkout.
      </p>
      {reservation.for_me && (
        <Button className="mt-5 h-11 w-full" disabled={busy} onClick={onPay}>
          Pay {amount}
        </Button>
      )}
    </>
  )
}

function Thread({
  conversation,
  onSent,
}: {
  conversation: ConversationDto
  onSent: (message: MessageDto) => void
}) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function send(event: FormEvent) {
    event.preventDefault()
    const body = text.trim()
    if (!body) return
    setBusy(true)
    setProblem(null)
    try {
      onSent(await offersService.send(conversation.id, body))
      setText('')
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'Not sent. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="messages" className="max-w-xl md:mt-10">
      <h2 id="messages" className="text-[10px] tracking-[0.16em] text-muted uppercase">
        Messages
      </h2>
      <ol className="mt-3 divide-y divide-line border-y border-line">
        {conversation.messages.map((message) => (
          <li key={message.id} className="py-3 text-[13px]">
            <p className={cn(message.kind === 'text' ? 'text-ink' : 'text-muted')}>
              {message.kind === 'text' && (
                <span className="mr-2 text-[11px] text-muted">
                  {message.mine ? 'You' : conversation.role === 'seller' ? 'Buyer' : 'Seller'}
                </span>
              )}
              {message.body}
            </p>
            {message.blocked && (
              <p role="alert" className="mt-1 text-[12px] text-danger">
                {message.warning}
              </p>
            )}
          </li>
        ))}
      </ol>
      <form onSubmit={send} className="mt-4">
        <Field label="Message" hint="Keep contact details and payment on Samwab.">
          <TextInput
            value={text}
            maxLength={2000}
            autoComplete="off"
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
        {problem && (
          <p role="alert" className="mt-2 text-[13px] text-danger">
            {problem}
          </p>
        )}
        <Button type="submit" variant="outline" className="mt-3 h-10 px-5" disabled={busy}>
          Send
        </Button>
      </form>
    </section>
  )
}
