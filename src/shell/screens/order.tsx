'use client'

import { OrderConfirmedPage } from '@/features/checkout'
import { browserOnly } from '../browserOnly'

export const OrderScreen = browserOnly(OrderConfirmedPage)
