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
/** F34: the buyer's own conversations, by listing (made with `make`). */
const mine = new Map<string, ConversationDto>()
// The sample Lady Dior Medium as a buyer sees it: $4,200, the seller's hidden lowest $3,600.
const ASK = 420000
const BUYER_LOWEST = 360000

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
  mine.clear()
}

/** Tests: what became of her offer on a listing (as the seller or the job would make it). */
export function settlePlaceholderOffer(
  listingId: string,
  to: 'accepted' | 'declined' | 'expired' | 'sold_to_another',
) {
  const found = mine.get(listingId)
  if (!found?.latest_offer) return
  const latest = found.latest_offer
  const closedOffer = {
    ...latest,
    status: to === 'sold_to_another' ? ('expired' as const) : to,
    can_accept: false,
    can_counter: false,
    can_decline: false,
    can_withdraw: false,
  }
  found.latest_offer = closedOffer
  if (to === 'accepted') {
    found.reservation = {
      amount: latest.amount,
      pay_by: new Date(Date.now() + DAY).toISOString(),
      for_me: true,
    }
  }
  found.messages.push(
    line(
      {
        accepted: `The seller accepted ${money(latest.amount.amount)}.`,
        declined: 'The seller didn’t accept this offer.',
        expired: 'The seller didn’t answer in time, so the offer has closed.',
        sold_to_another: 'This piece sold to another buyer, so the offer has closed.',
      }[to],
      'system',
    ),
  )
}

function current() {
  // First use: the sample conversation only. Her own offers (`mine`) are kept.
  state ??= { view: 'seller', conversation: fresh('seller', 'buyer_offer') }
  return state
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
  async mine() {
    const all = [...mine.values(), current().conversation]
    return structuredClone(all)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
      .map((each) => ({ ...each, messages: [] }))
  },
  async mineOn(listingId) {
    const found = mine.get(listingId)
    return found ? structuredClone(found) : null
  },
  async make(listingId, amountMinor) {
    const open = mine.get(listingId)?.latest_offer
    if (open?.status === 'open') {
      throw new ApiError({
        status: 409,
        code: 'offer_already_open',
        detail: 'You already have an offer open on this piece.',
      })
    }
    if (amountMinor < ASK / 2) {
      throw new ApiError({
        status: 422,
        code: 'offer_too_low',
        detail: 'This offer is too low for the seller. Offers start at half the price.',
      })
    }
    if (amountMinor > ASK) {
      throw new ApiError({
        status: 422,
        code: 'offer_above_ask',
        detail: 'That’s more than the price. Buy it now instead.',
      })
    }
    const sent = offer(amountMinor, 'buyer', 'buyer')
    // Below her hidden lowest price the server declines at once, and says only that.
    const below = amountMinor < BUYER_LOWEST
    const shown = below ? { ...sent, status: 'declined' as const, can_withdraw: false } : sent
    const conversation: ConversationDto = {
      id: `c-${listingId}`,
      role: 'buyer',
      listing: { id: listingId, title: 'Lady Dior Medium', ask: usd(ASK), photo_url: '' },
      latest_offer: shown,
      reservation: null,
      updated_at: new Date().toISOString(),
      messages: [
        line(`You offered ${money(amountMinor)}.`, 'offer_event', { offer: shown, mine: true }),
        ...(below ? [line('The seller didn’t accept this offer.', 'system')] : []),
      ],
    }
    mine.set(listingId, conversation)
    return structuredClone(conversation)
  },
  async conversation(id) {
    const own = [...mine.values()].find((each) => each.id === id)
    if (own) return structuredClone(own)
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
    const own = [...mine.values()].find((each) => each.latest_offer?.id === offerId)
    if (own) {
      const latest = own.latest_offer!
      if (latest.status !== 'open') closed()
      own.latest_offer = { ...latest, status: 'withdrawn', can_withdraw: false }
      own.messages.push(line('You withdrew your offer.', 'offer_event', { mine: true }))
      return structuredClone(own)
    }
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
