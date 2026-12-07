/**
 * Runs the site in tests without a browser address bar: an in-memory history (memoryHistory.ts),
 * the same screens and frames as src/app (testRoutes.ts), and the same 404 and error pages.
 */
import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { NavigationProvider } from '@/shared/router'
import * as screens from '@/shell/screens'
import { createMemoryHistory, type MemoryHistory } from './memoryHistory'
import { findRoute, type Frame } from './testRoutes'

/** True for the error Next.js's notFound() throws. */
function isNotFound(error: unknown): boolean {
  const digest = (error as { digest?: unknown } | null)?.digest
  return typeof digest === 'string' && digest.startsWith('NEXT_HTTP_ERROR_FALLBACK;404')
}

class Boundary extends Component<
  { children: ReactNode; fallback: (error: unknown) => ReactNode },
  { error: unknown }
> {
  override state: { error: unknown } = { error: null }
  static getDerivedStateFromError(error: unknown) {
    return { error }
  }
  override render() {
    return this.state.error ? this.props.fallback(this.state.error) : this.props.children
  }
}

function framed(frame: Frame, content: ReactNode): ReactNode {
  switch (frame) {
    case 'site':
      return <screens.RootLayout>{content}</screens.RootLayout>
    case 'focus':
      return <screens.FocusLayout>{content}</screens.FocusLayout>
    case 'sell':
      return <screens.SellingDeskFrame>{content}</screens.SellingDeskFrame>
    case 'sellFlow':
      return (
        <screens.SellingDeskFrame>
          <screens.SellFlowLayout>{content}</screens.SellFlowLayout>
        </screens.SellingDeskFrame>
      )
    case 'bid':
      return <screens.BidRoomFrame>{content}</screens.BidRoomFrame>
    case 'bare':
      return content
  }
}

function Redirect({ to, history }: { to: string; history: MemoryHistory }) {
  useEffect(() => history.go(to, { replace: true }), [to, history])
  return null
}

/** The site at the history's current address, inside its frame, with the site's 404 and error pages. */
export function MemoryApp({ history }: { history: MemoryHistory }) {
  const location = useSyncExternalStore(
    history.subscribe,
    () => history.state.location,
    () => history.state.location,
  )
  const found = findRoute(location.pathname)
  const params = found?.params ?? {}
  const value = { location, params, navigate: history.go }

  let page: ReactNode
  if (!found) page = <screens.NotFoundScreen />
  else if ('redirect' in found.route) {
    page = <Redirect to={found.route.redirect(params)} history={history} />
  } else {
    const { Screen, frame } = found.route
    page = (
      <Boundary
        key={location.pathname}
        fallback={(error) =>
          isNotFound(error) ? (
            <screens.NotFoundScreen />
          ) : (
            framed(frame, <screens.RouteErrorPage error={error} />)
          )
        }
      >
        {framed(frame, <Screen />)}
      </Boundary>
    )
  }
  return <NavigationProvider value={value}>{page}</NavigationProvider>
}

/** Gives a single component (not a whole page) the navigation it needs, at `initialPath`. */
export function MemoryRouter({
  children,
  initialPath = '/',
}: {
  children: ReactNode
  initialPath?: string
}) {
  const history = useMemoOnce(() => createMemoryHistory(initialPath))
  const location = useSyncExternalStore(
    history.subscribe,
    () => history.state.location,
    () => history.state.location,
  )
  return (
    <NavigationProvider value={{ location, params: {}, navigate: history.go }}>
      {children}
    </NavigationProvider>
  )
}

function useMemoOnce<T>(create: () => T): T {
  const [value] = useState(create)
  return value
}
