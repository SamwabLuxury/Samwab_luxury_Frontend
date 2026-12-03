/** Placeholder holdings for the demo member until the vault API exists. */
import { getProduct } from '@/features/catalog'
import type { Holding, HoldingStatus, VaultDocument, VaultOption, VerifyQuestion } from '../types'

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
        { id: 'window', label: 'Change-of-mind window ends', caption: '+24 h', state: 'upcoming' },
      ],
      facts: [
        { label: 'Paid', value: '$14,200 · paid 18 Nov · order 2611-0042' },
        { label: 'Delivering to', value: '88 Hudson Street, Apt 4B, New York' },
        { label: 'Seal', value: 'New seal on packing, number on your receipt' },
        {
          label: 'After delivery',
          value: '24 hours to change your mind · 14 days if not as described',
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

export const storageTerms = {
  items: [
    { label: 'Constance 24 · free until', value: '1 Dec 2026' },
    { label: 'After that', value: 'Monthly fee · TBD' },
    { label: 'Charged to', value: 'Visa' },
  ],
  note: 'Free for 90 days after you buy, and always while a piece is listed. We remind you 14 days before.',
}

export const payoutTerms = {
  items: [
    { label: 'Lady Dior · if it sells at $4,200', value: 'Shown before you accept' },
    { label: 'Paid', value: 'Within 7 days of completion' },
    { label: 'Completion', value: 'Delivery + 14-day return window' },
  ],
  note: 'What you receive after our fee is shown before you accept any offer.',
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

/** Pieces bought but not yet delivered, for "2 orders on their way". */
export const inTransitCount = holdings.filter(
  (holding) => holding.status === 'on-its-way' || holding.status === 'being-checked',
).length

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

/** Choices for a piece kept in the vault ("What next for it?"). */
export const vaultOptions: readonly VaultOption[] = [
  {
    id: 'keep',
    title: 'Keep it here',
    body: 'Insured on its shelf, checked on every move. Nothing to do.',
    note: 'Free until 1 Dec · then a monthly fee (TBD)',
    confirm: 'Keep it here',
    done: 'It stays on its shelf, insured. We remind you before free storage ends.',
  },
  {
    id: 'sell',
    title: 'Sell it',
    body: 'We suggest a price from recent sales in its grade; you set the minimum. It joins a coming drop.',
    note: 'Storage stays free while it is listed',
    confirm: 'Sell it',
    done: 'We will send a suggested price within a day. Nothing is listed until you agree.',
  },
  {
    id: 'send',
    title: 'Send it to me',
    body: 'Packed on camera with a new seal for your courier to collect. Outside the US, duties and taxes are payable on delivery.',
    note: 'Quote at checkout',
    confirm: 'Send it to me',
    done: 'We are packing it on camera. You will get a courier quote by email.',
  },
]
