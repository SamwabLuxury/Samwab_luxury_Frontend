'use client'

import { SignInPage } from '@/features/account'
import { browserOnly } from '../browserOnly'

export const SignInScreen = browserOnly(SignInPage)
