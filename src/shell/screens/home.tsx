'use client'

import { HomePage } from '@/features/home'
import { browserOnly } from '../browserOnly'

export const HomeScreen = browserOnly(HomePage)
