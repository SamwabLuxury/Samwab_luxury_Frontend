import type { ConversationDto } from '../api/offersApi'
import { when } from './outcome'

/** F35: one line on where an offer stands, and whether it waits for her. */
export function describeConversation(
  conversation: ConversationDto,
  now = Date.now(),
): { status: string; needsYou: boolean } {
  const seller = conversation.role === 'seller'
  const held = conversation.reservation
  if (held && new Date(held.pay_by).getTime() > now) {
    return held.for_me
      ? { status: `Accepted. Pay by ${when(held.pay_by)}.`, needsYou: true }
      : { status: `Accepted. The buyer pays by ${when(held.pay_by)}.`, needsYou: false }
  }
  const offer = conversation.latest_offer
  if (!offer) return { status: 'Messages only.', needsYou: false }
  switch (offer.status) {
    case 'open':
      if (offer.mine) {
        return {
          status: `Waiting for the ${seller ? 'buyer' : 'seller'}. They answer by ${when(offer.expires_at)}.`,
          needsYou: false,
        }
      }
      return { status: `Answer by ${when(offer.expires_at)}.`, needsYou: true }
    case 'accepted':
      return { status: 'Accepted.', needsYou: false }
    case 'countered':
      return { status: 'Countered.', needsYou: false }
    case 'declined':
    case 'auto_declined':
      return { status: offer.mine ? 'Not accepted.' : 'You declined.', needsYou: false }
    case 'withdrawn':
      return { status: offer.mine ? 'You withdrew it.' : 'Withdrawn.', needsYou: false }
    case 'expired':
      return { status: 'Closed. No answer in time.', needsYou: false }
  }
}
