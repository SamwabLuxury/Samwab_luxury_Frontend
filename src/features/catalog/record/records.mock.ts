/**
 * Placeholder passport and custody records until the records API exists.
 * Kelly 28 carries the record from the design; other pieces get a record derived from their data.
 */
import { imageAsset } from '@/shared/ui'
import { gradeLabel } from '../lib/grade'
import type { Product } from '../types'
import type { CustodyEvent, PieceRecord, UpcomingHandOver } from './types'

const deliveryLeg: readonly UpcomingHandOver[] = [
  {
    id: 'packed',
    stage: 'Packed',
    title: 'Packed for its buyer',
    note: 'With a new seal, on camera',
  },
  { id: 'courier', stage: 'Courier', title: 'Your courier', note: 'Hand-over filmed' },
  { id: 'delivered', stage: 'You', title: 'Delivered', note: 'Signed for by its buyer' },
]

const kellyRecord: PieceRecord = {
  passport: {
    description: 'Togo · gold · palladium hardware · 2019',
    checkedBy: 'Entrupy · E-48213',
    condition: 'Excellent · 7 flaws',
    restoration: 'Handle re-stitched, 2024',
    custody: 'Vault 1 · shelf 14-B',
    verified: true,
    stamps: ['Received', 'Graded', 'Verified', 'Vault'],
  },
  custody: {
    summary: 'Six hand-overs, never unsealed',
    seals: 1,
    gaps: 0,
    events: [
      {
        id: 'owner',
        from: 'Its owner',
        to: 'Our courier',
        stage: 'Owner',
        date: '01.11',
        day: '1 Nov',
        timestamp: '01.11.2026 · 10:15',
        title: 'Sealed by its owner.',
        note: 'Seal 004201 closed in front of the owner',
        body: 'Packed at home with our tamper-evident seal and filmed for the record.',
        tags: ['Filmed'],
        proof: 'film',
        category: 'seal',
      },
      {
        id: 'courier',
        from: 'Our courier',
        to: 'Vault 1',
        stage: 'Courier',
        date: '04.11',
        day: '4 Nov',
        timestamp: '04.11.2026 · 09:12',
        title: 'Received at Vault 1.',
        note: 'Seal 004201 intact, opened on camera',
        body: 'Insured courier; seal number checked and the opening filmed.',
        tags: ['Filmed', 'Seal intact'],
        proof: 'film',
        category: 'seal',
        image: imageAsset('products/picotin-lock-18.webp', 'Arrival at Vault 1', 'mist'),
      },
      {
        id: 'intake',
        from: 'Vault 1 intake',
        to: 'Photography',
        stage: 'Vault 1',
        date: '05.11',
        day: '5 Nov',
        timestamp: '05.11.2026 · 10:02',
        title: 'Photographed at intake.',
        note: 'All 7 marks photographed',
        body: 'Every surface photographed; seven marks found, each on the map.',
        tags: ['7 marks'],
        proof: 'photos',
        category: 'check',
      },
      {
        id: 'graded',
        from: 'Photography',
        to: 'Our reviewer',
        stage: 'Graded',
        date: '05.11',
        day: '5 Nov',
        timestamp: '05.11.2026 · 11:30',
        title: 'Graded: Excellent.',
        note: 'Graded Excellent',
        body: 'Reviewed against the photographs and signed off by a specialist.',
        tags: ['Signed'],
        proof: 'signature',
        category: 'check',
        image: imageAsset('products/classic-flap-medium.webp', 'Grading table', 'mist'),
      },
      {
        id: 'entrupy',
        from: 'Our reviewer',
        to: 'Entrupy check',
        stage: 'Entrupy',
        date: '05.11',
        day: '5 Nov',
        timestamp: '05.11.2026 · 15:05',
        title: 'Verified by Entrupy.',
        note: 'Certificate E-48213',
        body: 'Independent verification; certificate attached to the passport.',
        tags: ['Certificate'],
        proof: 'certificate',
        category: 'check',
        image: imageAsset('products/datejust-36-jubilee.webp', 'Entrupy scan', 'wine'),
      },
      {
        id: 'shelf',
        from: 'Entrupy check',
        to: 'Shelf 14-B',
        stage: 'Vault 1',
        date: 'now',
        day: '6 Nov · 14:02',
        timestamp: '06.11.2026 · 14:02',
        title: 'Back in the vault, held for you.',
        note: 'Checked onto the shelf on camera',
        body: 'Vault 1, Lagos · shelf 14-B. Insured while it waits. Checked onto the shelf on camera.',
        tags: ['Filmed', 'Insured', 'Seal 004201 intact'],
        proof: 'film',
        category: 'move',
      },
    ],
    upcoming: deliveryLeg,
    next: 'Next: packed for you on camera with a new seal, ready for your courier to collect.',
  },
}

const recordsById: Record<string, PieceRecord> = {
  'kelly-28-gold-togo': kellyRecord,
}

function deriveRecord(product: Product): PieceRecord {
  const partner = product.keeper === 'partner'
  const vaultEvents: CustodyEvent[] = [
    {
      id: 'owner',
      from: 'Its owner',
      to: 'Our courier',
      stage: 'Owner',
      date: '02.11',
      day: '2 Nov',
      timestamp: '02.11.2026 · 10:00',
      title: 'Sealed by its owner.',
      note: 'Seal closed in front of the owner',
      body: 'Packed with our tamper-evident seal and filmed for the record.',
      tags: ['Filmed'],
      proof: 'film',
      category: 'seal',
    },
    {
      id: 'vault-in',
      from: 'Our courier',
      to: product.custody,
      stage: product.custody,
      date: '05.11',
      day: '5 Nov',
      timestamp: '05.11.2026 · 09:30',
      title: `Received at ${product.custody}.`,
      note: 'Seal intact, opened on camera',
      body: 'Seal opened on camera and logged against the passport.',
      tags: ['Filmed', 'Seal intact'],
      proof: 'film',
      category: 'seal',
    },
    {
      id: 'graded',
      from: 'Our reviewer',
      to: 'Shelf',
      stage: 'Graded',
      date: 'now',
      day: '6 Nov',
      timestamp: '06.11.2026 · 12:00',
      title: `Graded: ${gradeLabel(product.grade)}.`,
      note: `Checked by ${product.checkedBy}`,
      body: `Checked by ${product.checkedBy} and held, insured, until it ships.`,
      tags: ['Insured'],
      proof: 'signature',
      category: 'check',
    },
  ]
  const partnerEvents: CustodyEvent[] = [
    {
      id: 'partner',
      from: 'Its owner',
      to: 'Our partner',
      stage: 'Partner',
      date: 'now',
      day: '6 Nov',
      timestamp: '06.11.2026 · 12:00',
      title: 'Held by a vetted partner.',
      note: 'Sealed, waiting to travel',
      body: 'Sent to Vault 1 when you buy it, then checked and graded before it ships to you.',
      tags: ['Insured'],
      proof: 'signature',
      category: 'move',
    },
  ]

  return {
    passport: {
      description: [product.inclusions || product.designer, product.year].join(' · '),
      checkedBy: partner ? 'On arrival at Vault 1' : product.checkedBy,
      condition: gradeLabel(product.grade),
      restoration: 'None',
      custody: product.custody,
      verified: !partner,
      stamps: partner ? ['Received'] : ['Received', 'Graded', 'Verified', 'Vault'],
    },
    custody: partner
      ? {
          summary: 'With a partner, sealed',
          seals: 1,
          gaps: 0,
          events: partnerEvents,
          upcoming: [
            {
              id: 'vault',
              stage: 'Vault 1',
              title: 'Travels to Vault 1',
              note: 'Sealed, opened on camera',
            },
            {
              id: 'checked',
              stage: 'Graded',
              title: 'Checked and graded',
              note: 'Entrupy, then a specialist',
            },
            ...deliveryLeg.slice(1),
          ],
          next: 'Next: it travels to Vault 1 to be checked once it is yours.',
        }
      : {
          summary: 'Three hand-overs, never unsealed',
          seals: 1,
          gaps: 0,
          events: vaultEvents,
          upcoming: deliveryLeg,
          next: 'Next: packed on camera with a new seal, ready for its courier.',
        },
  }
}

/** The passport and custody record for a piece. */
export function getPieceRecord(product: Product): PieceRecord {
  return recordsById[product.id] ?? deriveRecord(product)
}
