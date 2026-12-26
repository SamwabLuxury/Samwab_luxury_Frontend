'use client'

import { SellerDeskPage, ShipItPage } from '@/features/sell'
import { browserOnly } from '../browserOnly'

export const SellerDeskScreen = browserOnly(SellerDeskPage)

/** S16 "Ship it" (F40): inside the selling desk's frame, so sellers only. */
export const SellSaleScreen = browserOnly(ShipItPage)
