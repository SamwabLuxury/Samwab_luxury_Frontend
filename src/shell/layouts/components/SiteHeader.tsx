import { useState } from 'react'
import { Link, NavLink } from '@/shared/router'
import { AccountMenu } from '@/features/account'
import { useBag } from '@/features/bag'
import { formatDropLabel, useDrops } from '@/features/drops'
import { useInTransitCount } from '@/features/my-vault'
import { mainNavigation, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { pluralize } from '@/shared/lib/text'
import { Container, SearchIcon, Wordmark } from '@/shared/ui'
import { AnnouncementBar } from './AnnouncementBar'
import { SearchPanel } from './SearchPanel'

const utilityLinkClass = 'text-micro text-ink hover:text-muted'

export function SiteHeader() {
  const { count } = useBag()
  const inTransitCount = useInTransitCount()
  const [searching, setSearching] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const bagLabel = `Bag (${count})`

  return (
    <header className="bg-cream">
      <AnnouncementBar />

      <Container className="grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div>
          <button
            type="button"
            onClick={() => setSearching(true)}
            className="hidden w-full max-w-[220px] items-center gap-2 border-b border-ink/25 pb-1.5 text-left text-micro text-muted hover:border-ink md:flex"
          >
            <SearchIcon className="size-3.5 shrink-0" />
            Search pieces, houses or a passport Nº
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={cn(utilityLinkClass, 'md:hidden')}
          >
            Menu
          </button>
        </div>

        <Link to={routes.home} aria-label="Samwab home" className="col-start-2">
          <Wordmark />
        </Link>

        <div className="flex items-center justify-end gap-5">
          <span className="hidden md:block">
            <AccountMenu
              className={utilityLinkClass}
              buyingSummary={`${bagLabel} · ${pluralize(inTransitCount, 'order')} on their way`}
            />
          </span>
          <NavLink to={routes.bag} className={utilityLinkClass}>
            {bagLabel}
          </NavLink>
        </div>
      </Container>

      <nav aria-label="Main" className="hidden border-b border-line md:block">
        <ul className="flex h-10 items-center justify-center gap-10">
          {mainNavigation.map((item) => (
            <li key={item.label}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'block border-b py-1 text-micro tracking-[0.16em] whitespace-nowrap uppercase transition-colors',
                    isActive
                      ? 'border-ink text-ink'
                      : 'border-transparent text-muted hover:text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {searching && <SearchPanel onClose={() => setSearching(false)} />}
      {menuOpen && (
        <MobileMenu
          bagLabel={bagLabel}
          onClose={() => setMenuOpen(false)}
          onSearch={() => setSearching(true)}
        />
      )}
    </header>
  )
}

interface MobileMenuProps {
  bagLabel: string
  onClose: () => void
  onSearch: () => void
}

/** Full-screen menu for small screens. */
function MobileMenu({ bagLabel, onClose, onSearch }: MobileMenuProps) {
  const next = useDrops().schedule.upcoming
  const secondary = [
    { label: 'My Vault', to: routes.myVault },
    { label: 'Concierge on WhatsApp', to: routes.concierge },
  ]
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-50 flex flex-col bg-cream"
    >
      <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center px-6">
        <button
          type="button"
          onClick={onClose}
          className={cn(utilityLinkClass, 'justify-self-start')}
        >
          Close
        </button>
        <Wordmark className="text-lg" />
        <Link
          to={routes.bag}
          onClick={onClose}
          className={cn(utilityLinkClass, 'justify-self-end')}
        >
          {bagLabel}
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-6">
        <button
          type="button"
          onClick={() => {
            onClose()
            onSearch()
          }}
          className="flex w-full items-center gap-2 border-b border-ink/25 py-2 text-left text-micro text-muted"
        >
          <SearchIcon className="size-3.5" /> Search pieces, houses or a passport Nº
        </button>
        <ul className="mt-4 divide-y divide-line">
          {mainNavigation.map((item) => (
            <li key={item.label}>
              <Link
                to={item.to}
                onClick={onClose}
                className="flex items-baseline justify-between py-3"
              >
                <span className="font-serif text-2xl text-ink">{item.label}</span>
                {item.to === routes.shop && next && (
                  <span className="text-[10px] text-muted">{formatDropLabel(next)} · soon</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-6 space-y-2 text-xs">
          {secondary.map((item) => (
            <li key={item.label}>
              <Link to={item.to} onClick={onClose} className="text-ink">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <p className="bg-espresso px-6 py-4 text-[11px] text-cream/80">
        List members get 24 hours early.{' '}
        <Link to={routes.joinList} onClick={onClose} className="text-gold-soft underline">
          Join the list
        </Link>
      </p>
    </div>
  )
}
