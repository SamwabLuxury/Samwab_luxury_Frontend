import {
  apiCamera,
  apiIdentity,
  apiPayouts,
  apiSell,
  type CameraService,
  type IdentityService,
  type PayoutService,
  type SellService,
} from '../api/sellApi'
import {
  placeholderCamera,
  placeholderIdentity,
  placeholderPayouts,
  placeholderSell,
} from '../api/placeholderSell'

const live = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'

/** The real API on the live site; placeholder drafts in development and tests. */
export const sellService: SellService = live ? apiSell : placeholderSell

/** The live Samwab camera (backend E54), from the API or the placeholder. */
export const cameraService: CameraService = live ? apiCamera : placeholderCamera

/** S13: her payout account and card on file (backend E58), from the API or the placeholder. */
export const payoutService: PayoutService = live ? apiPayouts : placeholderPayouts

/** S1.3: her ID check with Stripe Identity (backend E59), from the API or the placeholder. */
export const identityService: IdentityService = live ? apiIdentity : placeholderIdentity
