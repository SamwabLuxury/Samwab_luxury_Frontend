/**
 * The six order and return messages, as email and WhatsApp content.
 * Builders take real order data, so the same copy feeds the backend and the dev preview.
 */
import { getProduct } from '@/features/catalog'
import type { Order } from '@/features/checkout'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import type { EmailContent, WhatsAppContent } from '../types'

const BRAND = 'Samwab Luxury'
const WHATSAPP_FOOTER = 'Samwab Luxury · samwab.com'
const short = (name: string) => name.split(',')[0] ?? name

export interface MessagePair {
  email: EmailContent
  whatsapp: WhatsAppContent
}

export function orderConfirmed(order: Order): MessagePair {
  const [first, second] = order.items
  const track = { label: 'Track the order', href: paths.track(order.id, order.customer.email) }
  /** Real stock has no packing date yet: the buyer hears from us when it's ready in Illinois. */
  const fromIllinois = first?.passported === false
  const illinoisBody = `We get ${order.items.length > 1 ? 'your pieces' : 'it'} ready, then message you the pickup address. Your courier collects in Illinois, USA.`
  const lines = order.items.map((item) => ({ label: item.name, value: formatPrice(item.price) }))
  return {
    email: {
      id: 'order-confirmed',
      subject: `${BRAND} · Your order is confirmed`,
      preheader: `Order ${order.id} · we’ll message you when it’s ready for your courier.`,
      image: { src: first?.image.src ?? '', alt: first?.image.alt ?? '' },
      eyebrow: `Order ${order.id}`,
      title: 'Your order is confirmed.',
      body: fromIllinois
        ? illinoisBody
        : second
          ? `Two pieces, travelling separately. The ${short(first?.name ?? '')} is packed on camera on Thursday, ready for your courier. The ${short(second.name)} goes to Vault 1 first to be checked.`
          : `The ${short(first?.name ?? '')} is packed on camera on Thursday, ready for your courier.`,
      actions: [track],
      details: [
        ...lines,
        ...(order.totals.tax !== null
          ? [{ label: order.totals.taxLabel, value: formatPrice(order.totals.tax) }]
          : []),
        { label: `Paid today · ${order.paidWith}`, value: formatPrice(order.totals.dueNow) },
      ],
      totalRow: true,
    },
    whatsapp: {
      id: 'order-confirmed',
      image: { src: first?.image.src ?? '', alt: first?.image.alt ?? '' },
      title: 'Your order is confirmed.',
      body: fromIllinois
        ? `Order ${order.id} · ${formatPrice(order.totals.dueNow)} paid. ${illinoisBody}`
        : `Order ${order.id} · ${formatPrice(order.totals.dueNow)} paid. The ${short(first?.name ?? '')} is ready for your courier from Thu 19 Nov${second ? `; the ${short(second.name)} goes to Vault 1 first to be checked` : ''}.`,
      footer: WHATSAPP_FOOTER,
      day: '18 Nov',
      time: '10:22',
      actions: [track],
    },
  }
}

export function readyToCollect(order: Order): MessagePair {
  const piece = order.items[0]
  const name = short(piece?.name ?? '')
  const track = { label: 'Track the order', href: paths.track(order.id, order.customer.email) }
  return {
    email: {
      id: 'ready-to-collect',
      subject: `${BRAND} · Your ${name} is ready today`,
      preheader: `Packed on camera with a new seal. Your courier can collect it in Illinois, USA.`,
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      eyebrow: `Order ${order.id} · ${name}`,
      title: `Your ${name} is ready to collect.`,
      body: `It was packed on camera with a new seal on Thu 19 Nov. Send your courier to our Illinois pickup address with order number ${order.id}; we film the hand-over.`,
      actions: [track],
      details: [
        { label: 'Packed on camera', value: 'Thu 19 Nov' },
        { label: 'Ready to collect', value: 'From Thu 19 Nov' },
        { label: 'Collected by', value: 'Your courier' },
        { label: 'Hand-over', value: 'Filmed' },
      ],
    },
    whatsapp: {
      id: 'ready-to-collect',
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      title: `Your ${name} is ready to collect.`,
      body: `Order ${order.id} · packed on camera and sealed. Your courier can collect it in Illinois, USA.`,
      footer: WHATSAPP_FOOTER,
      day: 'Today',
      time: '08:05',
      actions: [track],
    },
  }
}

export function buyerToVerify(): MessagePair {
  const piece = getProduct('gold-link-bracelet')
  const price = formatPrice(piece.price)
  const answer = (label: string, value: 'yes' | 'no', secondary = false) => ({
    label,
    href: `${paths.myVaultVerify(piece.id)}?answer=${value}`,
    secondary,
  })
  return {
    email: {
      id: 'buyer-to-verify',
      subject: `${BRAND} · Is it what you were shown?`,
      preheader: `Your ${piece.name} arrived at 10:42. Tell us by tomorrow 10:42.`,
      image: { src: piece.image.src, alt: piece.image.alt },
      eyebrow: `Buyer to verify · Nº ${piece.passportNumber}`,
      title: 'Is it what you were shown?',
      body: `Your ${piece.name} arrived today at 10:42. You have until tomorrow at 10:42 to tell us. If we don’t hear from you, it counts as yes and we pay the seller ${price}.`,
      actions: [answer('Yes, it is', 'yes'), answer('No, it isn’t', 'no', true)],
      note: 'If it isn’t, it goes back to its seller and return shipping is yours.',
    },
    whatsapp: {
      id: 'buyer-to-verify',
      image: { src: piece.image.src, alt: piece.image.alt },
      title: 'Is it what you were shown?',
      body: `Your ${piece.name} (Nº ${piece.passportNumber}) arrived today at 10:42. Tell us by tomorrow 10:42. No answer counts as yes, and we pay the seller ${price}.`,
      footer: WHATSAPP_FOOTER,
      day: 'Today',
      time: '10:44',
      actions: [answer('Yes, it is', 'yes'), answer('No, it isn’t', 'no')],
    },
  }
}

export function returnStarted(order: Order): MessagePair {
  const piece = order.items[0]
  const name = short(piece?.name ?? '')
  const refund = formatPrice(piece?.price ?? 0)
  const action = { label: 'See your return', href: paths.myVaultReturn(piece?.id ?? '') }
  return {
    email: {
      id: 'return-started',
      subject: `${BRAND} · Your return has started`,
      preheader: `Send it with your courier; we refund ${refund} once it’s checked.`,
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      eyebrow: `Return · order ${order.id}`,
      title: 'Your return has started.',
      body: `Send it to our Illinois address with your courier; the address and a return reference are in this email. Once the ${name} is back and checked, we refund ${refund} the way you paid.`,
      actions: [action],
      details: [
        { label: 'Piece', value: `${name} · Nº ${piece?.passportNumber ?? ''}` },
        { label: 'Reason', value: 'Changed my mind' },
        { label: 'Sending', value: 'Your courier' },
        { label: 'Refund', value: `${refund} USD` },
        { label: 'Return shipping', value: 'To be confirmed' },
      ],
    },
    whatsapp: {
      id: 'return-started',
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      title: 'Your return has started.',
      body: `${name} (Nº ${piece?.passportNumber ?? ''}): send it back with your courier; the address is in your email. Refund: ${refund}, once it’s back in Illinois and checked.`,
      footer: WHATSAPP_FOOTER,
      day: 'Today',
      time: '11:30',
      actions: [action],
    },
  }
}

export function claimReceived(order: Order, photos: number): MessagePair {
  const piece = order.items[0]
  const name = short(piece?.name ?? '')
  const refund = formatPrice(piece?.price ?? 0)
  const action = { label: 'See your claim', href: paths.myVaultReturn(piece?.id ?? '') }
  return {
    email: {
      id: 'claim-received',
      subject: `${BRAND} · We have your claim`,
      preheader: 'A person is reading it now, with your photos beside ours.',
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      eyebrow: `Claim · order ${order.id}`,
      title: 'We have your claim.',
      body: `A person is reading it now, with your ${photos} photos beside ours. We’ll write back with what happens next.`,
      actions: [action],
      details: [
        { label: 'Piece', value: `${name} · Nº ${piece?.passportNumber ?? ''}` },
        { label: 'Reason', value: 'Not as described' },
        { label: 'Photos', value: `${photos} added` },
        { label: 'If we agree', value: `${refund} USD` },
        { label: 'When we reply', value: 'To be confirmed' },
      ],
    },
    whatsapp: {
      id: 'claim-received',
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      title: 'We have your claim.',
      body: `${name} (Nº ${piece?.passportNumber ?? ''}), not as described. A person is reading it now, with your ${photos} photos beside ours.`,
      footer: WHATSAPP_FOOTER,
      day: 'Today',
      time: '11:20',
      actions: [action],
    },
  }
}

export function refundSent(order: Order): MessagePair {
  const piece = order.items[0]
  const name = short(piece?.name ?? '')
  const refund = formatPrice(piece?.price ?? 0)
  return {
    email: {
      id: 'refund-sent',
      subject: `${BRAND} · You’ve been refunded ${refund}`,
      preheader: `The ${name} is back with us and checked.`,
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      eyebrow: `Return · order ${order.id}`,
      title: 'You’ve been refunded.',
      body: `The ${name} is back with us and checked against its listing. We’ve refunded ${refund} to the card you paid with.`,
      actions: [{ label: 'Back to the shop', href: routes.shop }],
      details: [
        { label: 'Refunded', value: `${refund} USD` },
        { label: 'To', value: order.paidWith },
        { label: 'When it shows on your card', value: 'To be confirmed' },
      ],
    },
    whatsapp: {
      id: 'refund-sent',
      image: { src: piece?.image.src ?? '', alt: piece?.image.alt ?? '' },
      title: 'You’ve been refunded.',
      body: `${name} (Nº ${piece?.passportNumber ?? ''}) is back with us and checked. We’ve refunded ${refund} to your ${order.paidWith}.`,
      footer: WHATSAPP_FOOTER,
      day: 'Today',
      time: '15:10',
      actions: [{ label: 'Open the shop', href: routes.shop }],
    },
  }
}

/** All six messages, filled from a given order, in the order a customer receives them. */
export function messagesFor(order: Order): MessagePair[] {
  return [
    orderConfirmed(order),
    readyToCollect(order),
    buyerToVerify(),
    returnStarted(order),
    claimReceived(order, 3),
    refundSent(order),
  ]
}
