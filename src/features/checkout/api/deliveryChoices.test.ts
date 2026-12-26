import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  COURIER,
  SELLER_SENDS,
  deliveryLine,
  getDeliveryChoices,
  pickChoice,
  toChoices,
  type DeliveryChoicesDto,
} from './deliveryChoices'

const courier = {
  code: 'buyer_courier' as const,
  name: 'Send your own courier',
  detail: 'API words',
  needs_address: true,
}
const collect = {
  code: 'collect_in_person' as const,
  name: 'Collect in person',
  detail: 'Once you’ve paid, book a time and collect it at our vault. Bring photo ID.',
  needs_address: false,
}

afterEach(() => vi.unstubAllGlobals())

describe('delivery choices (backend E37)', () => {
  it('reads GET /api/v1/delivery-choices/', async () => {
    const body: DeliveryChoicesDto = { choices: [courier], collect_in_person_at: null }
    const fetchMock = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetchMock)

    await expect(getDeliveryChoices()).resolves.toEqual(body)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/api/v1/delivery-choices/')
  })

  it('offers her own courier until the answer arrives, or if it is empty', () => {
    expect(toChoices(undefined)).toEqual([COURIER])
    expect(toChoices({ choices: [], collect_in_person_at: null })).toEqual([COURIER])
  })

  it('keeps the Figma’s words for the courier', () => {
    const [only] = toChoices({ choices: [courier], collect_in_person_at: null })
    expect(only).toEqual(COURIER)
  })

  it('names the vault’s city for collecting in person, never a street', () => {
    const choices = toChoices({
      choices: [courier, collect],
      collect_in_person_at: { city: 'Chicago', region: 'IL' },
    })
    expect(choices.map((choice) => choice.code)).toEqual(['buyer_courier', 'collect_in_person'])
    expect(choices[1]).toMatchObject({
      name: 'Collect from the vault',
      needsAddress: false,
      detail: expect.stringContaining('Our vault is in Chicago, IL.'),
    })
    expect(JSON.stringify(choices)).not.toMatch(/Lagos|Nigeria/)
  })

  it('drops a choice this page doesn’t know', () => {
    const odd = { ...courier, code: 'drone' as never }
    expect(toChoices({ choices: [odd, collect], collect_in_person_at: null })).toHaveLength(1)
  })

  it('keeps her pick while it is offered, else the first choice', () => {
    const both = toChoices({ choices: [courier, collect], collect_in_person_at: null })
    expect(pickChoice(both, 'collect_in_person').code).toBe('collect_in_person')
    expect(pickChoice([COURIER], 'collect_in_person').code).toBe('buyer_courier')
    expect(pickChoice([], 'keep_in_vault')).toEqual(COURIER)
  })

  it('writes the summary’s delivery line', () => {
    expect(deliveryLine(COURIER)).toBe('Delivery · your own courier')
    expect(deliveryLine({ ...COURIER, code: 'collect_in_person' })).toBe(
      'Delivery · collect in person',
    )
    expect(deliveryLine({ ...COURIER, code: 'keep_in_vault' })).toBe('Delivery · kept in the vault')
  })

  it('offers only “sent by the seller” for a seller’s bag, and never for vault pieces (E75)', () => {
    const seller = {
      code: 'seller_ships' as const,
      name: 'Sent to you by the seller',
      detail: 'The seller sends it to your address within 3 working days, with tracking.',
      needs_address: true,
    }
    const dto = { choices: [courier, collect, seller], collect_in_person_at: null }

    expect(toChoices(dto).map((choice) => choice.code)).toEqual([
      'buyer_courier',
      'collect_in_person',
    ])
    expect(toChoices(dto, true)).toEqual([
      { code: 'seller_ships', name: seller.name, detail: seller.detail, needsAddress: true },
    ])
    // Not switched on in the API yet: the page still says how it would arrive.
    expect(toChoices({ choices: [courier], collect_in_person_at: null }, true)).toEqual([
      SELLER_SENDS,
    ])
    expect(deliveryLine(SELLER_SENDS)).toBe('Delivery · sent by the seller')
  })
})
