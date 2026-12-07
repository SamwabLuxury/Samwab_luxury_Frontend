import type { ReactNode } from 'react'
import { Link, useLocation } from '@/shared/router'
import { routes } from '@/shared/config'
import { Container, TextLink, Wordmark } from '@/shared/ui'
import { ConciergeDrawer } from './components/ConciergeDrawer'
import { focusBackFor } from './focusBack'

/**
 * Distraction-free chrome for checkout and order confirmation:
 * one way back, the wordmark, and the concierge. No menu, no footer.
 */
export function FocusLayout({ children }: { children: ReactNode }) {
  const back = focusBackFor(useLocation().pathname)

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
      <main>{children}</main>
      <ConciergeDrawer />
    </div>
  )
}
