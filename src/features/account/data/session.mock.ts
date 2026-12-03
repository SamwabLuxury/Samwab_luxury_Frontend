export type AccountMode = 'Buying' | 'Selling' | 'Bidding'

export interface PostalAddress {
  /** The API's id for a saved address; checkout sends it as shipping_address_id. */
  id?: string
  /** Who receives it, when it differs from the member's name. */
  recipientName?: string
  phone?: string
  line1: string
  line2?: string
  city: string
  region: string
  postcode: string
  country: string
}

/** Optional ways of using Samwab beyond buying; switched on when the member needs them. */
export interface AccountRole {
  enabled: boolean
  /** What the row says: activity when enabled, set-up effort when not. */
  summary: string
}

export interface SessionUser {
  name: string
  firstName: string
  initials: string
  email: string
  address: PostalAddress
  mode: AccountMode
  roles: { selling: AccountRole; bidding: AccountRole }
  /** False until the sign-up code is entered ("Verify later"). */
  emailVerified: boolean
  /** True until she gives a name ("Finish your profile"). */
  needsProfile: boolean
  /** Screens the API still owes her, e.g. "accept_terms" after new terms are published. */
  nextSteps?: readonly string[]
}

/** Demo member used by the placeholder sign-in until authentication exists. */
export const demoUser: SessionUser = {
  name: 'Amara Bello',
  firstName: 'Amara',
  initials: 'AB',
  email: 'amara.bello@example.com',
  address: {
    line1: '88 Hudson Street',
    line2: 'Apt 4B',
    city: 'New York',
    region: 'NY',
    postcode: '10013',
    country: 'United States',
  },
  mode: 'Buying',
  roles: {
    selling: { enabled: true, summary: 'Lady Dior listed · 1 offer to review' },
    bidding: { enabled: false, summary: 'One step: confirm a card for bids (Visa on file)' },
  },
  emailVerified: true,
  needsProfile: false,
}

export function formatAddress(address: PostalAddress, separator = ', '): string {
  return [
    [address.line1, address.line2].filter(Boolean).join(', '),
    `${address.city}, ${address.region} ${address.postcode}`,
  ].join(separator)
}
