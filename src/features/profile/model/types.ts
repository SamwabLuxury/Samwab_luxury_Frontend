import type { ActivityKind } from '../api/profileApi'

export type { ActivityKind } from '../api/profileApi'

/** Her profile, as the Profile and Edit profile screens show it. */
export interface ProfileData {
  firstName: string
  lastName: string
  email: string
  emailVerified: boolean
  /** "+19175550142", or empty. */
  whatsapp: string
  /** Empty: receipts carry her name. */
  receiptName: string
  billingAddressId: string | null
  /** Brand slugs. */
  followedHouses: readonly string[]
  twoStepOn: boolean
  /** ISO time she joined, for "Member since"; null if the API doesn't say. */
  joinedAt: string | null
}

export interface ProfilePatch {
  firstName?: string
  lastName?: string
  whatsapp?: string
  receiptName?: string
  billingAddressId?: string | null
  followedHouses?: readonly string[]
}

export interface House {
  slug: string
  name: string
}

/** E61: "Safari on iPhone" signed in for the first time, at this time. */
export interface NewSignIn {
  device: string
  at: string
}

export interface SignedInDevice {
  id: number
  userAgent: string
  /** ISO time the session started. */
  since: string
  current: boolean
}

export interface ActivityEntry {
  kind: ActivityKind
  at: string
  userAgent: string
}

export interface TwoStepStatus {
  on: boolean
  /** ISO time the authenticator app was added. */
  addedAt: string | null
  recoveryCodes: { total: number; unused: number } | null
}

export interface TwoStepSetup {
  secret: string
  /** otpauth:// link, for the QR code and "Add to the app on this phone". */
  url: string
}

export interface CodeSent {
  sentTo: string
  resendAfterSeconds: number
}
