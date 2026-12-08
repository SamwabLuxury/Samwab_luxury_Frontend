import { useCallback, useState, type ReactNode } from 'react'
import { AccountModal, AccountModalHostContext, AccountToastHost } from '@/features/account'
import { AcceptTermsBanner } from '@/features/legal'
import { useLocation } from '@/shared/router'
import { ConciergeDrawer } from './components/ConciergeDrawer'
import { MenuSheet } from './components/MenuSheet'
import { MobileTabBar } from './components/MobileTabBar'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'

export function RootLayout({ children }: { children: ReactNode }) {
  const { key } = useLocation()
  // The menu belongs to the page it was opened on: any navigation (a link, the browser's
  // back button) closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null)
  const menuOpen = menuOpenOn === key
  const closeMenu = useCallback(() => setMenuOpenOn(null), [])

  return (
    <AccountModalHostContext value={true}>
      <div className="flex min-h-screen flex-col pb-tab-bar md:pb-0">
        <SiteHeader />
        <AcceptTermsBanner />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <ConciergeDrawer />
        <AccountModal />
        <AccountToastHost />
        {menuOpen && <MenuSheet onClose={closeMenu} />}
        <MobileTabBar menuOpen={menuOpen} onMenu={() => setMenuOpenOn(menuOpen ? null : key)} />
      </div>
    </AccountModalHostContext>
  )
}
