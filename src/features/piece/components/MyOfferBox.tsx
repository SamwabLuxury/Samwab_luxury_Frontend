import { offerTime, type ConversationDto, type OfferOutcome } from '@/features/offers'
import { fromMoney } from '@/shared/api'
import { formatPrice } from '@/shared/lib/formatPrice'

/**
 * F34 (Figma 03 · Piece page · offer pending): her own offer on this piece, under the buttons,
 * with a link that opens the offer panel.
 */
export function MyOfferBox({
  conversation,
  outcome,
  onOpen,
}: {
  conversation: ConversationDto
  outcome: OfferOutcome
  onOpen: () => void
}) {
  const offer = conversation.latest_offer
  if (!offer || outcome === 'none') return null
  const amount = formatPrice(fromMoney(offer.amount))
  const lines: Record<Exclude<OfferOutcome, 'none'>, [string, string, string]> = {
    open: offer.mine
      ? [
          `Your offer: ${amount}`,
          `Seller answers by ${offerTime(offer.expires_at)}. The piece stays for sale until then.`,
          'View or withdraw',
        ]
      : [
          `The seller countered: ${amount}`,
          `Answer by ${offerTime(offer.expires_at)}.`,
          'See the counter',
        ],
    accepted: [
      `Offer accepted: ${formatPrice(fromMoney(conversation.reservation?.amount ?? offer.amount))}`,
      `Held for you until ${offerTime(conversation.reservation?.pay_by ?? offer.expires_at)}.`,
      'Pay now',
    ],
    declined: [`The seller passed on ${amount}`, 'Nothing was charged.', 'Offer again'],
    closed: [`Your offer of ${amount} has closed`, 'Nothing was charged.', 'Offer again'],
    sold: [`Your offer of ${amount} has closed`, 'Another buyer bought it.', 'See more'],
  }
  const [title, body, action] = lines[outcome]
  return (
    <div className="mt-4 rounded-[2px] bg-sand/80 p-4">
      <p className="text-[14px] text-ink md:text-[13px]">{title}</p>
      <p className="mt-1 text-[13px] text-ink/80 md:text-[12px]">{body}</p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-3 text-[14px] text-ink underline underline-offset-4 hover:text-muted md:text-[13px]"
      >
        {action}
      </button>
    </div>
  )
}
