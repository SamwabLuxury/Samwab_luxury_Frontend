/**
 * What checkout offers now (backend E37, `GET /api/v1/delivery-choices/`). Checkout refuses any
 * other choice with 422 `delivery_choice_not_available`, so the page shows only these. Until the
 * answer arrives, or if it can't be fetched, checkout offers her own courier, which is always on.
 */
import { apiRequest } from '@/shared/api'

export type DeliveryCode = 'buyer_courier' | 'collect_in_person' | 'keep_in_vault'

export interface DeliveryChoiceDto {
  code: DeliveryCode
  name: string
  detail: string
  needs_address: boolean
}

export interface DeliveryChoicesDto {
  choices: DeliveryChoiceDto[]
  /** Only the city and state: the street address comes with her paid order. */
  collect_in_person_at: { city: string; region: string } | null
}

export interface DeliveryChoice {
  code: DeliveryCode
  name: string
  detail: string
  needsAddress: boolean
}

export const COURIER: DeliveryChoice = {
  code: 'buyer_courier',
  name: 'Send your own courier',
  detail: 'Any insured courier; hand-over filmed, seal number on the receipt.',
  needsAddress: true,
}

const KNOWN: readonly DeliveryCode[] = ['buyer_courier', 'collect_in_person', 'keep_in_vault']

/** The Figma's words win where it has them (04 · Checkout); its vault lines name Lagos, so the
 * API's words stand for collecting in person. */
const FIGMA: Partial<Record<DeliveryCode, { name: string; detail?: string }>> = {
  buyer_courier: { name: COURIER.name, detail: COURIER.detail },
  collect_in_person: { name: 'Collect from the vault' },
}

export const deliveryChoicesKey = 'delivery-choices'

export function getDeliveryChoices(signal?: AbortSignal): Promise<DeliveryChoicesDto> {
  return apiRequest<DeliveryChoicesDto>('/api/v1/delivery-choices/', signal ? { signal } : {})
}

/** The choices to show, in the API's order; her own courier when the answer is missing or empty. */
export function toChoices(dto: DeliveryChoicesDto | undefined): DeliveryChoice[] {
  const offered = (dto?.choices ?? [])
    .filter((choice) => KNOWN.includes(choice.code))
    .map((choice) => {
      const where = dto?.collect_in_person_at
      const detail =
        choice.code === 'collect_in_person' && where
          ? `${choice.detail} Our vault is in ${where.city}, ${where.region}.`
          : choice.detail
      const figma = FIGMA[choice.code]
      return {
        code: choice.code,
        name: figma?.name ?? choice.name,
        detail: figma?.detail ?? detail,
        needsAddress: choice.needs_address,
      }
    })
  return offered.length > 0 ? offered : [COURIER]
}

/** Her pick if checkout still offers it, else the first choice offered. */
export function pickChoice(
  choices: readonly DeliveryChoice[],
  wanted: DeliveryCode,
): DeliveryChoice {
  return choices.find((choice) => choice.code === wanted) ?? choices[0] ?? COURIER
}

/** The summary's delivery line. */
export function deliveryLine(choice: DeliveryChoice): string {
  switch (choice.code) {
    case 'collect_in_person':
      return 'Delivery · collect in person'
    case 'keep_in_vault':
      return 'Delivery · kept in the vault'
    default:
      return 'Delivery · your own courier'
  }
}
