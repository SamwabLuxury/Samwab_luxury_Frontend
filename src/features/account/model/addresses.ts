import { useCallback, useState } from 'react'
import { useQuery } from '@/shared/api'
import {
  createAddress,
  deleteAddress,
  listAddresses,
  updateAddress,
  type AddressDto,
  type NewAddressDto,
} from '../api/authApi'
import type { PostalAddress } from '../data/session.mock'
import { useSession } from './useSession'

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

/** A session address in the API's shape, for the placeholder address book. */
function toAddressDto(address: PostalAddress, recipient: string): AddressDto {
  return {
    id: address.id ?? 'placeholder-address',
    label: '',
    recipient_name: address.recipientName ?? recipient,
    line1: address.line1,
    line2: address.line2 ?? null,
    city: address.city,
    region: address.region,
    postal_code: address.postcode,
    country: address.country,
    phone: address.phone ?? null,
    is_default: true,
  }
}

/** Empty optional fields are left out rather than sent as "". */
function compact(input: AddressInput): NewAddressDto {
  return Object.fromEntries(
    Object.entries(input).filter(([, value]) => typeof value !== 'string' || value.trim() !== ''),
  ) as unknown as NewAddressDto
}

/** Only the fields that differ from the saved address (PATCH sends only what changes). */
export function addressChanges(saved: AddressDto, input: AddressInput): Partial<NewAddressDto> {
  const changes: Partial<NewAddressDto> = {}
  for (const [key, value] of Object.entries(input) as [keyof AddressInput, string | undefined][]) {
    const next = value?.trim() ?? ''
    const current = (saved[key] ?? '') as string
    if (next !== current) {
      // Clearing an optional line sends null for line2; other optional fields send "".
      ;(changes as Record<string, unknown>)[key] = next === '' && key === 'line2' ? null : next
    }
  }
  return changes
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
export const saveAddress =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? saveViaApi : savePlaceholder

async function changeViaApi(saved: AddressDto, input: AddressInput): Promise<AddressDto> {
  const changes = addressChanges(saved, input)
  if (Object.keys(changes).length === 0) return saved
  return updateAddress(saved.id, changes)
}

async function changePlaceholder(saved: AddressDto, input: AddressInput): Promise<AddressDto> {
  return { ...saved, ...addressChanges(saved, input) } as AddressDto
}

/** Changes a saved address; throws ApiError (400 field errors, 404 if it is gone). */
export const changeAddress =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? changeViaApi : changePlaceholder

export interface AddressBook {
  addresses: readonly AddressDto[]
  status: 'loading' | 'ready' | 'error'
  /** Reads the list again (after a change, a removal, or a 404). */
  reload: () => void
  /** Makes this one her default; the old default stops being it. */
  makeDefault: (id: string) => Promise<void>
  /** Removes it; her newest other address becomes the default if it was the default. */
  remove: (id: string) => Promise<void>
}

/** Her saved addresses from GET /api/v1/me/addresses/, with change, remove and make default. */
function useApiAddressBook(): AddressBook {
  const { user, refresh } = useSession()
  const query = useQuery(user ? `me:addresses:${user.email}` : null, () => listAddresses())
  const { retry } = query
  const reload = useCallback(() => {
    retry()
    // Her default address lives on the session too (checkout delivers there).
    void refresh()
  }, [retry, refresh])

  return {
    addresses: query.data?.results ?? [],
    status: query.data ? 'ready' : query.status === 'error' ? 'error' : 'loading',
    reload,
    makeDefault: async (id) => {
      await updateAddress(id, { is_default: true })
      reload()
    },
    remove: async (id) => {
      await deleteAddress(id)
      reload()
    },
  }
}

/**
 * Placeholder: the demo member has one address, her session's. Changes go to the session, so the
 * list always shows what checkout will deliver to.
 */
function usePlaceholderAddressBook(): AddressBook {
  const { user } = useSession()
  const [removed, setRemoved] = useState(false)
  const addresses = !removed && user?.address.line1 ? [toAddressDto(user.address, user.name)] : []
  return {
    addresses,
    status: 'ready',
    reload: () => undefined,
    // Her only address is already her default.
    makeDefault: async () => undefined,
    remove: async () => setRemoved(true),
  }
}

export const useAddressBook =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? useApiAddressBook : usePlaceholderAddressBook
