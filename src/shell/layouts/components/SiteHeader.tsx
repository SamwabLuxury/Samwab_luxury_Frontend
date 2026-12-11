import { useState } from 'react'
import { Link, NavLink, useLocation } from '@/shared/router'
import { AccountMenu } from '@/features/account'
import { useBag } from '@/features/bag'
import { useInTransitCount } from '@/features/my-vault'
import { mainNavigation, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { pluralize } from '@/shared/lib/text'
import { BagIcon, Container, SearchIcon, Wordmark } from '@/shared/ui'
import { useInBrowser } from '@/shell/browserOnly'
import { AnnouncementBar } from './AnnouncementBar'
import { ChipRail } from './ChipRail'
import { SearchPanel } from './SearchPanel'

const utilityLinkClass = 'text-micro text-ink hover:text-muted'

export function SiteHeader() {
  // The bag and orders live on this device, which the server can't see: it renders them empty,
  // and the browser fills them in once the page is running.
  const inBrowser = useInBrowser()
  const bag = useBag()
  const transit = useInTransitCount()
  const count = inBrowser ? bag.count : 0
  const inTransitCount = inBrowser ? transit : 0
  const [searching, setSearching] = useState(false)
  const { pathname } = useLocation()
  const bagLabel = `Bag (${count})`
  // Phones show the quick filters on the home page and the shop (Figma 01, 02 · mobile).
  const showChips = pathname === routes.home || pathname === routes.shop

  return (
    <header className="bg-cream">
      <AnnouncementBar />

      <Container className="grid h-[60px] grid-cols-[1fr_auto_1fr] items-center gap-4 md:h-16">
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
            onClick={() => setSearching(true)}
            aria-label="Search pieces, houses or a passport Nº"
            className="-ml-2.5 flex size-11 items-center justify-center text-ink md:hidden"
          >
            <SearchIcon className="size-[22px]" />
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
          <NavLink to={routes.bag} className={cn(utilityLinkClass, 'hidden md:inline')}>
            {bagLabel}
          </NavLink>
          <Link
            to={routes.bag}
            aria-label={bagLabel}
            className="relative -mr-2.5 flex size-11 items-center justify-center text-ink md:hidden"
          >
            <BagIcon className="size-[22px]" />
            {count > 0 && (
              <span
                aria-hidden
                className="absolute top-1.5 right-1.5 flex min-w-4 items-center justify-center rounded-full bg-gold-deep px-1 text-[10px] leading-4 text-white"
              >
                {count}
              </span>
            )}
          </Link>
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
                    isActive || item.activeOn?.includes(pathname)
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

      {showChips && <ChipRail className="md:hidden" />}

      {searching && <SearchPanel onClose={() => setSearching(false)} />}
    </header>
  )
}
