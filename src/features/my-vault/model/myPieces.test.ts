import { describe, expect, it } from 'vitest'
import type { MyPieceDto } from '../api/myPiecesApi'
import { toMyPiece } from './myPieces'

/** The example answer of GET /api/v1/me/pieces/ (build E33). */
const kelly: MyPieceDto = {
  piece: {
    id: '01a2422d-33f1-76c0-bfc3-ac1ef0e59fc0',
    title: 'Kelly 28, Gold Togo',
    brand: { name: 'Hermès', slug: 'hermes' },
    condition_grade: '',
    verification_status: 'unverified',
    passport_number: null,
    vault_location: 'Vault 1 · shelf 14-B',
  },
  order_id: '01a2422d-33fd-74d3-a9d9-b674acbc47e7',
  order_number: '2612-0001',
  listing_id: '01a2422d-33f3-704b-8547-4bb31a461c37',
  price: { amount: 1_250_000, currency: 'USD' },
  bought_at: '2026-12-04T17:49:48.419398Z',
  where: 'in_vault',
  where_label: 'In Vault 1 · shelf 14-B, kept for you',
  next_step: 'book_courier',
}

describe('toMyPiece', () => {
  it('keeps what My Vault shows, as the API writes it', () => {
    expect(toMyPiece(kelly)).toMatchObject({
      title: 'Kelly 28, Gold Togo',
      brand: 'Hermès',
      orderId: kelly.order_id,
      orderNumber: '2612-0001',
      price: 12_500,
      where: 'in_vault',
      whereLabel: 'In Vault 1 · shelf 14-B, kept for you',
      vaultLocation: 'Vault 1 · shelf 14-B',
      nextStep: 'book_courier',
    })
  })

  it('leaves out the grade and passport until it has them', () => {
    const piece = toMyPiece(kelly)
    expect(piece.grade).toBeNull()
    expect(piece.passportNumber).toBeNull()
    expect(
      toMyPiece({ ...kelly, piece: { ...kelly.piece, condition_grade: 'very_good' } }).grade,
    ).toBe('Very good')
  })

  it('hides the shelf when the piece is not in the vault', () => {
    expect(
      toMyPiece({ ...kelly, piece: { ...kelly.piece, vault_location: null } }).vaultLocation,
    ).toBeNull()
  })
})
