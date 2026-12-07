import type { ReactNode } from 'react'
import { AccountModal, AccountToastHost } from '@/features/account'
import { AcceptTermsBanner } from '@/features/legal'
import { ConciergeDrawer } from './components/ConciergeDrawer'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <AcceptTermsBanner />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ConciergeDrawer />
      <AccountModal />
      <AccountToastHost />
    </div>
  )
}
