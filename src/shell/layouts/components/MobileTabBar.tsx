import type { ComponentType, SVGProps } from 'react'
import { useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { useInBrowser } from '@/shared/lib/useInBrowser'
import { NavLink } from '@/shared/router'
import { CloseIcon, GridIcon, HomeIcon, LockIcon, MenuIcon, ShieldCheckIcon } from '@/shared/ui'

type Icon = ComponentType<SVGProps<SVGSVGElement>>

interface Tab {
  label: string
  to: string
  icon: Icon
  end?: boolean
}

/** The fourth tab is her own vault: "My Vault" once she's signed in (the lead, 8 Dec), so it
 * isn't mistaken for the public page about the vault. */
function tabsFor(signedIn: boolean): Tab[] {
  return [
    { label: 'Home', to: routes.home, icon: HomeIcon, end: true },
    { label: 'Shop', to: routes.shop, icon: GridIcon },
    { label: 'Verify', to: routes.verify, icon: ShieldCheckIcon },
    { label: signedIn ? 'My Vault' : 'Vault', to: routes.myVault, icon: LockIcon },
  ]
}

const itemClass =
  'flex h-[62px] flex-1 flex-col items-center justify-center gap-1.5 text-[11px] transition-colors'

function TabLabel({ active, children }: { active: boolean; children: string }) {
  return (
    <span
      className={cn(
        'whitespace-nowrap',
        active ? 'tracking-[0.16em] text-ink uppercase' : 'text-muted',
      )}
    >
      {children}
    </span>
  )
}

interface MobileTabBarProps {
  menuOpen: boolean
  onMenu: () => void
}

/** The phone's bottom tab bar (Figma 01 · mobile, "Tab bar"): Home, Shop, Verify, Vault (My Vault
 * when signed in), Menu. */
export function MobileTabBar({ menuOpen, onMenu }: MobileTabBarProps) {
  // Who is signed in is known only in the browser: the server writes "Vault", and the browser
  // switches it once the page is running, so the two first renders agree.
  const { user } = useSession()
  const signedIn = useInBrowser() && user !== null
  const tabs = tabsFor(signedIn)
  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line-gold bg-cream pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-[78px] items-start pt-2">
        {tabs.map(({ label, to, icon: TabIcon, end }) => (
          <li key={label} className="flex flex-1">
            <NavLink to={to} end={end ?? false} className={itemClass}>
              {({ isActive }) => (
                <>
                  <TabIcon
                    className={cn('size-5', isActive && !menuOpen ? 'text-ink' : 'text-muted')}
                  />
                  <TabLabel active={isActive && !menuOpen}>{label}</TabLabel>
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li className="flex flex-1">
          <button
            type="button"
            onClick={onMenu}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            className={itemClass}
          >
            {menuOpen ? (
              <CloseIcon className="size-5 text-ink" />
            ) : (
              <MenuIcon className="size-5 text-muted" />
            )}
            <TabLabel active={menuOpen}>Menu</TabLabel>
          </button>
        </li>
      </ul>
    </nav>
  )
}
