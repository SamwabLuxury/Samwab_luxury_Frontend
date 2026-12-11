import { useEffect, useRef, type ReactNode } from 'react'
import { accountLink, useSession } from '@/features/account'
import { paths, routes } from '@/shared/config'
import { Link, useLocation, useNavigate } from '@/shared/router'
import { Avatar, ChatIcon, ChevronRightIcon } from '@/shared/ui'

/** "Menu · tab open · mobile" (Figma 18): a sheet over the page, above the tab bar. */
export function MenuSheet({ onClose }: { onClose: () => void }) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const { user, signOut } = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  // Closes on Escape, on the backdrop and from the tab bar's Menu button (which toggles it);
  // not on any outside press, or pressing Menu would close the sheet and reopen it at once.
  useEffect(() => {
    const sheet = sheetRef.current
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    sheet?.focus()
    const scrolling = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      // Tab stays inside the sheet while it is open.
      if (event.key === 'Tab' && sheet) {
        const items = [...sheet.querySelectorAll<HTMLElement>('a[href], button')]
        const first = items[0]
        const last = items.at(-1)
        if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === sheet)
        ) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = scrolling
      document.removeEventListener('keydown', onKey)
      // Back to the Menu button, which stays on screen after a navigation too.
      if (opener?.isConnected) opener.focus()
    }
  }, [onClose])

  const signIn = accountLink(pathname, 'sign-in')

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(78px+env(safe-area-inset-bottom))] z-30 md:hidden">
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-ink/45" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        className="absolute inset-x-0 bottom-0 flex h-[640px] max-h-[calc(100%-1rem)] flex-col overflow-y-auto rounded-t-[20px] bg-cream px-4 pt-2.5 outline-none"
      >
        <span aria-hidden className="mx-auto mb-4 h-1 w-9 shrink-0 rounded-full bg-ink/30" />

        {user ? (
          <Link
            to={routes.profile}
            onClick={onClose}
            className="flex min-h-16 items-center gap-3 rounded-sm bg-sand px-3.5"
          >
            <Avatar initials={user.initials} size="md" />
            <span className="flex-1">
              <span className="block text-sm text-ink">{user.name}</span>
              <span className="block text-xs text-muted">Profile · Sign-in and security</span>
            </span>
            <ChevronRightIcon className="size-5 text-ink" />
          </Link>
        ) : (
          <Link
            to={signIn.to}
            state={signIn.state}
            onClick={onClose}
            className="flex min-h-16 items-center gap-3 rounded-sm bg-sand px-3.5"
          >
            <span className="flex-1">
              <span className="block text-sm text-ink">Sign in or join</span>
              <span className="block text-xs text-muted">Your vault, orders and passports</span>
            </span>
            <ChevronRightIcon className="size-5 text-ink" />
          </Link>
        )}

        <ul className="mt-4 divide-y divide-line border-b border-line">
          <MenuRow to={routes.sell} onClose={onClose} aside="Send a piece in">
            Sell with Samwab
          </MenuRow>
          <MenuRow to={routes.journal} onClose={onClose}>
            Journal
          </MenuRow>
          <MenuRow to={routes.track} onClose={onClose}>
            Track an order
          </MenuRow>
          <MenuRow to={paths.trust('how-we-check')} onClose={onClose}>
            How we check every piece
          </MenuRow>
          <MenuRow to={paths.trust('returns')} onClose={onClose}>
            Returns
          </MenuRow>
        </ul>

        <Link
          to={routes.concierge}
          onClick={onClose}
          className="mt-4 flex min-h-11 items-center gap-2 text-sm text-ink"
        >
          <ChatIcon className="size-[22px]" /> Concierge on WhatsApp
        </Link>
        <p className="mt-2 text-sm text-muted">
          <Link to={paths.trust('channels')} onClick={onClose}>
            Official channels
          </Link>
          {' · '}
          <Link to={routes.terms} onClick={onClose}>
            Terms
          </Link>
          {' · '}
          <Link to={paths.legalDocument('privacy_policy')} onClick={onClose}>
            Privacy
          </Link>
        </p>

        {/* Phones have no account menu in the header, so signing out lives here. */}
        {user && (
          <button
            type="button"
            onClick={() => {
              onClose()
              signOut()
              navigate(routes.home)
            }}
            className="mt-6 flex min-h-[52px] w-full items-center border-y border-line text-left text-lg text-ink"
          >
            Sign out
          </button>
        )}

        <p className="mt-auto flex items-center justify-between border-t border-line py-5 text-sm">
          <span className="text-muted">Shipping to</span>
          <span className="text-ink">United States · USD</span>
        </p>
      </div>
    </div>
  )
}

interface MenuRowProps {
  to: string
  onClose: () => void
  aside?: string
  children: ReactNode
}

function MenuRow({ to, onClose, aside, children }: MenuRowProps) {
  return (
    <li>
      <Link to={to} onClick={onClose} className="flex min-h-[52px] items-center gap-3">
        <span className="flex-1 text-lg text-ink">{children}</span>
        {aside && <span className="text-sm text-gold-deep">{aside}</span>}
        <ChevronRightIcon className="size-5 text-ink" />
      </Link>
    </li>
  )
}
