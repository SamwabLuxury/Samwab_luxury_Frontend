/**
 * Placeholder mode: the seller's side of one conversation (the desk's sample offer on the
 * Lady Dior Medium), answering like the server (E44): 24 hours to answer, accept reserves it
 * for the buyer for 24 hours, a counter can't go below her lowest price.
 */
import { ApiError } from '@/shared/api'
import type { ConversationDto, MessageDto, OffersService, OfferDto, Party } from './offersApi'

export const PLACEHOLDER_CONVERSATION = 'c-lady-dior'
const FEE_BPS = 2500
const LOWEST = 400000
const DAY = 86_400_000

let state: { view: Party; conversation: ConversationDto } | null = null

function usd(amount: number) {
  return { amount, currency: 'USD' }
}

function offer(amount: number, from: Party, view: Party): OfferDto {
  const myTurn = from !== view
  return {
    id: `o-${Math.random().toString(36).slice(2, 8)}`,
    from_party: from,
    mine: from === view,
    amount: usd(amount),
    status: 'open',
    expires_at: new Date(Date.now() + DAY).toISOString(),
    can_accept: myTurn,
    can_counter: myTurn,
    can_decline: myTurn,
    can_withdraw: view === 'buyer' && from === 'buyer',
    you_receive: view === 'seller' ? usd(Math.round((amount * (10000 - FEE_BPS)) / 10000)) : null,
  }
}

function line(body: string, kind: MessageDto['kind'], extra: Partial<MessageDto> = {}): MessageDto {
  return {
    id: `m-${Math.random().toString(36).slice(2, 8)}`,
    kind,
    mine: false,
    body,
    created_at: new Date().toISOString(),
    offer: null,
    blocked: false,
    warning: '',
    ...extra,
  }
}

function fresh(view: Party, start: 'buyer_offer' | 'seller_counter'): ConversationDto {
  const first =
    start === 'buyer_offer'
      ? offer(440000, 'buyer', view)
      : { ...offer(460000, 'seller', view), id: 'o-counter' }
  return {
    id: PLACEHOLDER_CONVERSATION,
    role: view,
    listing: { id: 'lady-dior-medium', title: 'Lady Dior Medium', ask: usd(490000), photo_url: '' },
    latest_offer: first,
    reservation: null,
    updated_at: new Date().toISOString(),
    messages: [
      line(view === 'seller' ? 'A buyer offered $4,400.' : 'You offered $4,400.', 'offer_event', {
        offer: first,
        mine: view === 'buyer',
      }),
    ],
  }
}

/**
 * Tests: a fresh conversation, seen by the seller (default) or the buyer, starting with the
 * buyer's $4,400 offer (default) or the seller's $4,600 counter.
 */
export function resetPlaceholderOffers(
  view: Party = 'seller',
  start: 'buyer_offer' | 'seller_counter' = 'buyer_offer',
) {
  state = { view, conversation: fresh(view, start) }
}

function current() {
  if (!state) resetPlaceholderOffers()
  return state!
}

function closed(): never {
  throw new ApiError({ status: 409, code: 'offer_closed', detail: 'This offer is closed.' })
}

function latestOpen(offerId: string) {
  const { conversation } = current()
  const latest = conversation.latest_offer
  if (!latest || latest.id !== offerId || latest.status !== 'open') closed()
  return latest
}

function close(status: OfferDto['status']) {
  const { conversation } = current()
  const latest = conversation.latest_offer!
  conversation.latest_offer = {
    ...latest,
    status,
    can_accept: false,
    can_counter: false,
    can_decline: false,
    can_withdraw: false,
  }
}

const money = (amount: number) =>
  `$${(amount / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`

export const placeholderOffers: OffersService = {
  async conversation(id) {
    const { conversation } = current()
    if (id !== conversation.id) {
      throw new ApiError({ status: 404, code: 'not_found', detail: 'Not found.' })
    }
    return structuredClone(conversation)
  },
  async accept(offerId) {
    const latest = latestOpen(offerId)
    const { conversation, view } = current()
    close('accepted')
    conversation.reservation = {
      amount: latest.amount,
      pay_by: new Date(Date.now() + DAY).toISOString(),
      for_me: view === 'buyer',
    }
    conversation.messages.push(
      line(
        `${view === 'seller' ? 'You' : 'The buyer'} accepted ${money(latest.amount.amount)}.`,
        'offer_event',
        {
          mine: true,
        },
      ),
    )
    return structuredClone(conversation)
  },
  async counter(offerId, amountMinor) {
    latestOpen(offerId)
    const { conversation, view } = current()
    if (view === 'seller' && amountMinor < LOWEST) {
      throw new ApiError({
        status: 422,
        code: 'counter_below_lowest_price',
        detail: 'That’s below your lowest price.',
      })
    }
    close('countered')
    const next = offer(amountMinor, view, view)
    conversation.latest_offer = next
    conversation.messages.push(
      line(`You countered with ${money(amountMinor)}.`, 'offer_event', { offer: next, mine: true }),
    )
    return structuredClone(conversation)
  },
  async decline(offerId) {
    latestOpen(offerId)
    close('declined')
    const { conversation } = current()
    conversation.messages.push(line('You declined the offer.', 'offer_event', { mine: true }))
    return structuredClone(conversation)
  },
  async withdraw(offerId) {
    latestOpen(offerId)
    close('withdrawn')
    const { conversation } = current()
    conversation.messages.push(line('You withdrew your offer.', 'offer_event', { mine: true }))
    return structuredClone(conversation)
  },
  async send(_conversationId, body) {
    const { conversation } = current()
    const blocked = /\d{7,}|@|https?:|whatsapp|zelle|cash ?app|paypal/i.test(body)
    const message = line(body, 'text', {
      mine: true,
      blocked,
      warning: blocked
        ? 'For your safety, keep contact details and payment on Samwab. This message wasn’t sent.'
        : '',
    })
    conversation.messages.push(message)
    return structuredClone(message)
  },
}
