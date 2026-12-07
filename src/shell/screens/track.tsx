'use client'

import { OrderTrackingPage } from '@/features/checkout'
import { browserOnly } from '../browserOnly'

export const TrackScreen = browserOnly(OrderTrackingPage)
