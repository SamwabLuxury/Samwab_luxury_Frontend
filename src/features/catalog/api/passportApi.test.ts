import { describe, expect, it } from 'vitest'
import { kellyListing } from '@/test/fixtures/listings'
import { passportToProduct, toPieceRecord, type PassportDto } from './passportApi'

/** Shaped like the live answer for passport 9WNRDHR2T3 (Dec 2026). */
const passport: PassportDto = {
  passport_number: 9,
  printed_number: '0000 09',
  public_code: '9WNRDHR2T3',
  issued_at: '2026-12-01T09:26:36.756764Z',
  piece: {
    ...kellyListing.piece,
    title: 'Chanel Quilted Shopping Tote, Black Aged Calfskin',
    brand: { id: 'b', name: 'Chanel', slug: 'chanel' },
    product_model: null,
    size_label: '',
    production_year: null,
    condition_grade: 'excellent',
    verification_status: 'verified',
    authentication_basis: '',
    custody_status: 'in_vault',
    passport_code: '9WNRDHR2T3',
    passport_number: '0000 09',
    checked_with: 'LegitApp',
    check_reference: null,
    custody_place: 'Illinois, USA',
  },
  owner_display: 'Samwab',
  ownership_history: [],
  condition_reports: [],
  restorations: [],
  certificates: [],
}

describe('passports from the API', () => {
  it('fills the passport card from the passport', () => {
    expect(toPieceRecord(passport).passport).toEqual({
      description: 'Bags',
      checkedBy: 'LegitApp',
      condition: 'Excellent',
      restoration: 'None',
      custody: 'Illinois, USA',
      verified: true,
      stamps: ['Received', 'Graded', 'Verified', 'Vault'],
    })
  })

  it('says plainly when no hand-overs are recorded yet', () => {
    expect(toPieceRecord(passport).custody).toMatchObject({
      summary: 'No hand-overs recorded yet',
      events: [],
    })
  })

  it('turns ownership entries, condition reports and restorations into the record', () => {
    const record = toPieceRecord({
      ...passport,
      ownership_history: [
        {
          sequence: 1,
          reason: 'Received at intake',
          at: '2026-11-02T10:00:00Z',
          entry_hash: 'abcdef1234',
        },
        {
          sequence: 2,
          reason: 'Sold on samwabluxury.com',
          at: '2026-12-02T10:00:00Z',
          entry_hash: '99887766aa',
        },
      ],
      condition_reports: [
        {
          grade: 'very_good',
          flaws: [
            {
              type: 'corner_rub',
              severity: 'minor',
              where: 'Base, front left',
              note: '',
              photo: null,
            },
          ],
          at: '2026-11-03T10:00:00Z',
        },
      ],
      restorations: [{ description: 'Edge paint touched up', performed_by: 'Our atelier' }],
      piece: { ...passport.piece, check_reference: 'E-48213' },
    })

    expect(record.passport).toMatchObject({
      checkedBy: 'LegitApp · E-48213',
      condition: 'Very good · 1 marks',
      restoration: 'Edge paint touched up · Our atelier',
    })
    expect(record.custody.events.map((event) => event.title)).toEqual([
      'Received at intake',
      'Sold on samwabluxury.com',
    ])
    expect(record.custody.summary).toBe('2 recorded hand-overs')
  })

  it('names the piece by its passport, without a price (a passport has none)', () => {
    expect(passportToProduct(passport)).toMatchObject({
      id: '9WNRDHR2T3',
      passportNumber: '0000 09',
      passportCode: '9WNRDHR2T3',
      designer: 'Chanel',
      checkedBy: 'LegitApp',
      custody: 'Illinois, USA',
      provenance: 'Samwab',
    })
  })
})
