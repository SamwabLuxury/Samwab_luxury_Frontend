/**
 * Offers on sellers' bags (backend E44; page F33): one conversation between a buyer and the
 * seller, with its offers and messages. The seller's lowest price never reaches a buyer.
 */
import { apiRequest, type Money } from '@/shared/api'

export type Party = 'buyer' | 'seller'
export type OfferStatus =
  'open' | 'accepted' | 'countered' | 'declined' | 'auto_declined' | 'withdrawn' | 'expired'

export interface OfferDto {
  id: string
  from_party: Party
  mine: boolean
  amount: Money
  status: OfferStatus
  expires_at: string
  can_accept: boolean
  can_counter: boolean
  can_decline: boolean
  can_withdraw: boolean
  /** Seller only: what she'd receive after Samwab's fee. */
  you_receive: Money | null
}

export interface MessageDto {
  id: string
  kind: 'text' | 'offer_event' | 'system'
  mine: boolean
  body: string
  created_at: string
  offer: OfferDto | null
  blocked: boolean
  warning: string
}

export interface ConversationDto {
  id: string
  role: Party
  listing: { id: string; title: string; ask: Money; photo_url: string }
  latest_offer: OfferDto | null
  reservation: { amount: Money; pay_by: string; for_me: boolean } | null
  updated_at: string
  messages: MessageDto[]
}

export interface OffersService {
  conversation(id: string, signal?: AbortSignal): Promise<ConversationDto>
  accept(offerId: string): Promise<ConversationDto>
  counter(offerId: string, amountMinor: number): Promise<ConversationDto>
  decline(offerId: string): Promise<ConversationDto>
  withdraw(offerId: string): Promise<ConversationDto>
  send(conversationId: string, body: string): Promise<MessageDto>
}

const answer = (offerId: string, action: string, body?: object) =>
  apiRequest<ConversationDto>(`/api/v1/offers/${encodeURIComponent(offerId)}/${action}/`, {
    method: 'POST',
    ...(body ? { body } : {}),
  })

export const apiOffers: OffersService = {
  conversation: (id, signal) =>
    apiRequest<ConversationDto>(`/api/v1/conversations/${encodeURIComponent(id)}/messages/`, {
      ...(signal ? { signal } : {}),
    }),
  accept: (offerId) => answer(offerId, 'accept'),
  counter: (offerId, amountMinor) => answer(offerId, 'counter', { amount_minor: amountMinor }),
  decline: (offerId) => answer(offerId, 'decline'),
  withdraw: (offerId) => answer(offerId, 'withdraw'),
  send: (conversationId, body) =>
    apiRequest<MessageDto>(
      `/api/v1/conversations/${encodeURIComponent(conversationId)}/messages/`,
      {
        method: 'POST',
        body: { body },
      },
    ),
}
