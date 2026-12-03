import { describe, expect, it } from 'vitest'
import type { Product } from '@/features/catalog'
import {
  applyFilters,
  countByDesigner,
  DEFAULT_FILTERS,
  describeFilters,
  parseFilters,
  writeFilters,
} from './vaultFilters'

const make = (overrides: Partial<Product>): Product => ({
  id: 'x',
  passportNumber: '0000 00',
  passportCode: null,
  name: 'Piece',
  designer: 'Hermès',
  grade: 'New',
  checkedBy: 'LegitApp',
  keeper: 'samwab',
  custody: 'Vault 1',
  year: 2020,
  price: 1_000,
  currency: 'USD',
  fairPrice: { low: 900, high: 1_100 },
  provenance: 'In Vault 1',
  inclusions: '',
  category: 'bags',
  status: 'available',
  addedAt: '2026-01-01T00:00:00.000Z',
  image: { src: '', alt: '', tone: 'mist' },
  ...overrides,
})

const vault = [
  make({ id: 'birkin', designer: 'Hermès', price: 21_500, addedAt: '2026-03-01T00:00:00.000Z' }),
  make({ id: 'flap', designer: 'Chanel', price: 8_400, addedAt: '2026-02-01T00:00:00.000Z' }),
  make({
    id: 'alma',
    designer: 'Louis Vuitton',
    price: 890,
    keeper: 'partner',
    addedAt: '2026-04-01T00:00:00.000Z',
  }),
]

describe('vault filters', () => {
  it('round-trips through the URL', () => {
    const filters = {
      designers: ['Hermès', 'Chanel'],
      keeper: 'partner',
      price: 'under-1000',
      category: 'small-leather-goods',
      condition: 'new',
      sort: 'price-asc',
    } as const
    expect(parseFilters(writeFilters(new URLSearchParams(), filters))).toEqual(filters)
  })

  it('reads "Back in the vault this week" and keeps it through the URL', () => {
    const filters = parseFilters(new URLSearchParams('fresh=week'))
    expect(filters.fresh).toBe('week')
    expect(writeFilters(new URLSearchParams(), filters).get('fresh')).toBe('week')
    expect(parseFilters(new URLSearchParams('fresh=month')).fresh).toBeUndefined()
  })

  it('ignores unknown values in the URL', () => {
    expect(
      parseFilters(new URLSearchParams('price=free&sort=random&condition=worn&category=../x')),
    ).toEqual(DEFAULT_FILTERS)
  })

  it('reads the home page tiles’ links: a category, under $5,000, new only', () => {
    expect(
      parseFilters(new URLSearchParams('category=bags&price=under-5000&condition=new')),
    ).toMatchObject({ category: 'bags', price: 'under-5000', condition: 'new' })

    const bags = applyFilters(
      [make({ id: 'tote', category: 'bags' }), make({ id: 'tank', category: 'watches' })],
      { ...DEFAULT_FILTERS, category: 'bags' },
    )
    expect(bags.map((piece) => piece.id)).toEqual(['tote'])
    expect(
      applyFilters([make({ id: 'worn', grade: 'Excellent' }), make({ id: 'unworn' })], {
        ...DEFAULT_FILTERS,
        condition: 'new',
      }).map((piece) => piece.id),
    ).toEqual(['unworn'])
    expect(describeFilters({ ...DEFAULT_FILTERS, category: 'small-leather-goods' })).toEqual([
      'Small leather goods',
    ])
  })

  it('filters by designer and price band, newest first by default', () => {
    expect(applyFilters(vault, DEFAULT_FILTERS).map((p) => p.id)).toEqual([
      'alma',
      'birkin',
      'flap',
    ])
    expect(
      applyFilters(vault, { ...DEFAULT_FILTERS, designers: ['Hermès'] }).map((p) => p.id),
    ).toEqual(['birkin'])
    expect(
      applyFilters(vault, { ...DEFAULT_FILTERS, price: 'under-1000' }).map((p) => p.id),
    ).toEqual(['alma'])
  })

  it('returns nothing when filters exclude every piece', () => {
    expect(
      applyFilters(vault, { ...DEFAULT_FILTERS, designers: ['Hermès'], price: 'under-1000' }),
    ).toEqual([])
  })

  it('sorts by price', () => {
    expect(
      applyFilters(vault, { ...DEFAULT_FILTERS, sort: 'price-desc' }).map((p) => p.id),
    ).toEqual(['birkin', 'flap', 'alma'])
  })

  it('counts pieces per house, most stocked first', () => {
    expect(countByDesigner([...vault, make({ designer: 'Chanel' })])[0]).toEqual({
      designer: 'Chanel',
      count: 2,
    })
  })

  it('describes active filters for the results line', () => {
    expect(
      describeFilters({ ...DEFAULT_FILTERS, designers: ['Hermès'], price: 'under-1000' }),
    ).toEqual(['Hermès', 'under $1,000'])
  })
})
