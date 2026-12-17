'use client'

import { PhoneCameraPage } from '@/features/sell-flow'
import { browserOnly } from '../browserOnly'

/** The Samwab camera on her phone (backend E54): full screen, drawn in the browser only. */
export const PhoneCameraScreen = browserOnly(PhoneCameraPage)
