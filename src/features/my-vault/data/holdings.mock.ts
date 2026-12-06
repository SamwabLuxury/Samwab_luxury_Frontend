/**
 * Placeholder pieces for screens whose API isn't built yet (the seller desk, the buyer's own
 * check, the piece record). My Vault itself reads GET /api/v1/me/pieces/.
 */
import { getProduct } from '@/features/catalog'
import type { Holding, HoldingStatus, VaultDocument, VerifyQuestion } from '../types'

export const holdings: readonly Holding[] = [
  {
    product: getProduct('kelly-28-gold-togo'),
    status: 'on-its-way',
    statusNote: 'Paid today, 18 Nov',
    next: { when: 'Thu 19 Nov', what: 'Packed on camera with a new seal, ready for your courier.' },
    action: { label: 'Track it', kind: 'track' },
    record: {
      headline: 'On its way to you',
      headlineNote: 'ready for your courier',
      orderId: '2611-0042',
      milestones: [
        { id: 'paid', label: 'Paid in full', caption: '18 Nov', state: 'done' },
        { id: 'packed', label: 'Packed on camera', caption: 'Thu 19 Nov', state: 'current' },
        { id: 'ready', label: 'Ready to collect', caption: 'Thu 19 Nov', state: 'upcoming' },
        {
          id: 'delivered',
          label: 'Delivered by your courier',
          caption: 'Mon 23 – Tue 24',
          state: 'upcoming',
        },
        { id: 'window', label: 'Return window ends', caption: '+12 h', state: 'upcoming' },
      ],
      facts: [
        { label: 'Paid', value: '$14,200 · paid 18 Nov · order 2611-0042' },
        { label: 'Delivering to', value: '88 Hudson Street, Apt 4B, New York' },
        { label: 'Seal', value: 'New seal on packing, number on your receipt' },
        {
          label: 'After delivery',
          value: '12 hours to ask for a return',
        },
      ],
    },
  },
  {
    product: getProduct('datejust-36-jubilee'),
    status: 'being-checked',
    statusNote: 'On its way to Vault 1 from our partner',
    next: {
      when: 'In 4–6 days',
      what: 'Checked and graded, we message you the result. Then it ships to you.',
    },
    action: { label: 'See its record', kind: 'record' },
  },
  {
    product: getProduct('constance-24-etoupe'),
    status: 'in-vault',
    statusNote: 'Shelf 09-A · insured · bought 2 Sep',
    next: {
      when: 'Storage free until 1 Dec',
      what: 'Then a monthly fee to your card. Keep it here, sell it, or send it to you.',
    },
    action: { label: 'Choose', kind: 'choose' },
  },
  {
    product: getProduct('lady-dior-medium'),
    status: 'selling',
    statusNote: 'Listed at $4,200 · in Drop 03',
    next: {
      when: '1 offer · $3,900',
      what: 'From a vetted dealer, open until Fri 20 Nov. Your minimum is never cut.',
    },
    action: { label: 'Review offer', kind: 'offer' },
    offer: {
      amount: 3_900,
      from: 'A vetted dealer',
      openUntil: 'Fri 20 Nov, 18:00',
      listedAt: 4_200,
    },
  },
  {
    product: getProduct('gold-link-bracelet'),
    status: 'to-verify',
    statusNote: 'Delivered today, 10:42 · Buyer to verify',
    next: {
      when: '23 h left to answer',
      what: 'Three quick questions. No answer by tomorrow 10:42 counts as yes.',
    },
    action: { label: 'Verify it', kind: 'verify' },
  },
]

export const statusLabels: Record<HoldingStatus, string> = {
  'on-its-way': 'On its way to you',
  'being-checked': 'Being checked',
  'in-vault': 'In Vault 1',
  selling: 'Selling',
  'to-verify': 'Yours to verify',
}

export const pieceDocuments: readonly VaultDocument[] = [
  { id: 'receipt', title: 'Receipt, order 2611-0042', detail: 'PDF · 18 Nov' },
  { id: 'certificate', title: 'Passport certificate', detail: 'Nº 0042 17' },
  { id: 'condition', title: 'Condition report', detail: 'Excellent · 7 marks' },
  { id: 'terms', title: 'Terms of sale', detail: 'Accepted 18 Nov' },
  { id: 'film', title: 'Packing film', detail: 'after Thu 19 Nov' },
]

export function findHolding(pieceId: string): Holding | undefined {
  return holdings.find((holding) => holding.product.id === pieceId)
}

/** Buyer-to-verify questions for the gold link bracelet, from the design. */
const bracelet = getProduct('gold-link-bracelet')
export const verifyQuestions: readonly VerifyQuestion[] = [
  {
    id: 'whole',
    question: 'Does it look like the photographs?',
    yesLabel: 'Yes, it matches',
    shots: [
      { caption: 'Shown when you bought it', image: bracelet.image },
      { caption: 'Yours, on delivery', image: bracelet.image, focus: 'object-left' },
    ],
  },
  {
    id: 'chain',
    question: 'Does the chain match the photograph?',
    yesLabel: 'Yes, it matches',
    shots: [
      { caption: 'The chain, as shown', image: bracelet.image, focus: 'object-top' },
      { caption: 'Yours, on delivery', image: bracelet.image, focus: 'object-bottom' },
    ],
  },
  {
    id: 'clasp',
    question: 'Does the clasp open and close as it should?',
    yesLabel: 'Yes, it works',
    shots: [{ caption: 'The clasp, as shown in its listing', image: bracelet.image }],
  },
]
