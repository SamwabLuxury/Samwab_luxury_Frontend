'use client'

import { BagPage } from '@/features/bag'
import { useAcceptedOffers } from '@/features/offers'
import { browserOnly } from '../browserOnly'

/** The bag, with her accepted offers' prices (F35). */
export const BagScreen = browserOnly(function BagWithOffers() {
  return <BagPage agreed={useAcceptedOffers()} />
})
