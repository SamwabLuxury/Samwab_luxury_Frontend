import type { ReactNode } from 'react'
import { Link, NavLink } from '@/shared/router'
import { AccountMenu } from '@/features/account'
import { useBag } from '@/features/bag'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Container, Wordmark } from '@/shared/ui'
import { ConciergeDrawer } from './components/ConciergeDrawer'

/** Only "Live now" is designed; the other tabs stay in the room until they are. */
const roomNavigation = [
  { label: 'Live now', to: routes.bidRoom },
  { label: 'Upcoming', to: `${routes.bidRoom}#upcoming` },
  { label: 'Your bids (3)', to: `${routes.bidRoom}#bids` },
  { label: 'Won', to: `${routes.bidRoom}#won` },
] as const

/** Dark chrome for live bidding: the room's own tabs, the account, nothing else. */
export function BidRoomLayout({ children }: { children: ReactNode }) {
  const { count } = useBag()
  return (
    <div className="min-h-screen bg-espresso text-cream">
      <header>
        <Container className="flex h-16 items-center justify-between gap-6">
          <Link to={routes.home} aria-label="Samwab home" className="flex items-baseline gap-6">
            <Wordmark className="text-base" />
            <span className="text-[10px] tracking-[0.18em] text-gold uppercase">Bid room</span>
          </Link>
          <nav aria-label="Bid room" className="hidden md:block">
            <ul className="flex gap-8">
              {roomNavigation.map((item, index) => (
                <li key={item.label}>
                  <NavLink
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      cn(
                        'border-b py-1 text-micro tracking-[0.16em] uppercase',
                        isActive && index === 0
                          ? 'border-gold text-gold'
                          : 'border-transparent text-cream/80 hover:text-cream',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="text-ink">
            <AccountMenu buyingSummary={`Bag (${count})`} className="text-micro text-cream" />
          </div>
        </Container>
      </header>
      <main>
        <Container>{children}</Container>
      </main>
      <ConciergeDrawer />
    </div>
  )
}
