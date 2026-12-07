'use client'

import { ShopPage } from '@/features/shop'
import { browserOnly } from '../browserOnly'

export const ShopScreen = browserOnly(ShopPage)
