import { env } from '@/shared/config'
import { createAddress, type AddressDto, type NewAddressDto } from '../api/authApi'
import type { PostalAddress } from '../data/session.mock'

/** What the address form collects, named as the API names it. */
export type AddressInput = Required<
  Pick<NewAddressDto, 'recipient_name' | 'line1' | 'city' | 'country'>
> &
  Pick<NewAddressDto, 'label' | 'line2' | 'region' | 'postal_code' | 'phone'>

export function toPostalAddress(address: AddressDto): PostalAddress {
  return {
    id: address.id,
    recipientName: address.recipient_name,
    ...(address.phone ? { phone: address.phone } : {}),
    line1: address.line1,
    ...(address.line2 ? { line2: address.line2 } : {}),
    city: address.city,
    region: address.region,
    postcode: address.postal_code,
    country: address.country,
  }
}

/** Empty optional fields are left out rather than sent as "". */
function compact(input: AddressInput): NewAddressDto {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => typeof value !== 'string' || value.trim() !== ''),
  ) as unknown as NewAddressDto
}

async function saveViaApi(input: AddressInput): Promise<PostalAddress> {
  const saved = await createAddress({ ...compact(input), is_default: true })
  return toPostalAddress(saved)
}

async function savePlaceholder(input: AddressInput): Promise<PostalAddress> {
  return {
    id: crypto.randomUUID(),
    recipientName: input.recipient_name,
    line1: input.line1,
    ...(input.line2 ? { line2: input.line2 } : {}),
    city: input.city,
    region: input.region ?? '',
    postcode: input.postal_code ?? '',
    country: input.country,
  }
}

/** Saves a delivery address as her default; throws ApiError (with field errors) when refused. */
export const saveAddress = env.dataSource === 'api' ? saveViaApi : savePlaceholder
