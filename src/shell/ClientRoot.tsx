'use client'

import type { ReactNode } from 'react'
import { NextNavigationProvider } from '@/shared/router/NextNavigationProvider'
import { AppProviders } from './providers/AppProviders'

/**
 * The app-wide providers (session, bag, orders, shipping) and the navigation bridge, around every
 * page. What is drawn in the browser only is decided per screen and frame (see browserOnly.tsx),
 * so the server still answers 404s and redirects with the right status.
 *
 * No Suspense boundary here on purpose: pages render per request (see src/app/layout.tsx), and
 * a boundary above every page would let the response start before a page can answer 404 or
 * redirect, which would then go out as 200.
 */
export function ClientRoot({ children }: { children: ReactNode }) {
  return (
    <NextNavigationProvider>
      <AppProviders>{children}</AppProviders>
    </NextNavigationProvider>
  )
}
