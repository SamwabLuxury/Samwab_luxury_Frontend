import { Link, Outlet, useMatches } from 'react-router'
import { routes } from '@/shared/config'
import { Container, TextLink, Wordmark } from '@/shared/ui'
import { ConciergeDrawer } from './components/ConciergeDrawer'

/** Route `handle` for pages in the focus layout: the link in the top-left corner. */
export interface FocusHandle {
  back: { label: string; to: string }
}

function isFocusHandle(handle: unknown): handle is FocusHandle {
  return typeof handle === 'object' && handle !== null && 'back' in handle
}

/**
 * Distraction-free chrome for checkout and order confirmation:
 * one way back, the wordmark, and the concierge. No menu, no footer.
 */
export function FocusLayout() {
  const handle = useMatches()
    .map((match) => match.handle)
    .findLast(isFocusHandle)
  const back = handle?.back ?? { label: 'Back to shop', to: routes.shop }

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-line">
        <Container className="grid h-14 grid-cols-[1fr_auto_1fr] items-center">
          <TextLink to={back.to} className="justify-self-start text-[11px] no-underline">
            {back.label}
          </TextLink>
          <Link to={routes.home} aria-label="Samwab home">
            <Wordmark className="text-base" />
          </Link>
          <TextLink to={routes.concierge} className="justify-self-end text-[11px] no-underline">
            Concierge on WhatsApp
          </TextLink>
        </Container>
      </header>
      <main>
        <Outlet />
      </main>
      <ConciergeDrawer />
    </div>
  )
}
