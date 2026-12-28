import type { ReactNode } from 'react'
import { Link, useLocation } from '@/shared/router'
import { AccountMenu } from '@/features/account'
import { useDeskSummary } from '@/features/sell'
import { useBag } from '@/features/bag'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Container, Wordmark } from '@/shared/ui'
import { ConciergeDrawer } from './components/ConciergeDrawer'

/**
 * Seller sections. Overview, In progress, Listings and Offers are parts of the desk (F32: real
 * data; F43: bags in progress); Payouts still opens My Vault.
 */
const deskNavigation = [
  { label: 'Overview', to: routes.sell, end: true },
  { label: 'In progress', to: `${routes.sell}#in-progress`, end: true },
  { label: 'Listings', to: `${routes.sell}#listings`, end: true },
  { label: 'Offers', to: `${routes.sell}#offers`, end: true },
  { label: 'Payouts', to: `${routes.myVault}#payouts`, end: true },
  { label: 'Send a piece in', to: routes.sellNew, end: false },
] as const

/** Every page of selling a bag counts as "Send a piece in": S2 and each bag's own pages. */
const SELLING_A_BAG = [routes.sellNew, '/sell/bags/']

/** Chrome for the selling desk: dark header, seller navigation, no shop menu or footer. */
export function SellingDeskLayout({ children }: { children: ReactNode }) {
  const { count } = useBag()
  // F32: buyers' offers waiting for her answer (E65), shown as "Offers (n)".
  const offers = useDeskSummary().data?.openOffers ?? 0
  const { pathname, hash } = useLocation()
  const isActive = (item: (typeof deskNavigation)[number]) =>
    item.end
      ? `${pathname}${hash}` === item.to
      : SELLING_A_BAG.some((start) => pathname.startsWith(start))

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-espresso text-cream">
        <Container className="flex h-16 items-center justify-between">
          <Link to={routes.home} aria-label="Samwab home" className="flex items-baseline gap-6">
            <Wordmark className="text-base" />
            <span className="text-[10px] tracking-[0.18em] text-gold uppercase">Selling desk</span>
          </Link>
          <div className="text-ink">
            <AccountMenu buyingSummary={`Bag (${count})`} className="text-micro text-cream" />
          </div>
        </Container>
        <nav aria-label="Selling desk">
          <Container>
            <ul className="flex h-12 items-center gap-8 overflow-x-auto">
              {deskNavigation.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    aria-current={isActive(item) ? 'page' : undefined}
                    className={cn(
                      'block border-b py-1 text-micro tracking-[0.16em] whitespace-nowrap uppercase',
                      isActive(item)
                        ? 'border-gold text-gold'
                        : 'border-transparent text-cream/80 hover:text-cream',
                    )}
                  >
                    {item.label === 'Offers' && offers > 0 ? `Offers (${offers})` : item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </nav>
      </header>
      <main>{children}</main>
      <ConciergeDrawer />
    </div>
  )
}
