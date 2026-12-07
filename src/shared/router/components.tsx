'use client'

/**
 * The app's own navigation API: links, redirects, the current location and its query string.
 *
 * Pages and components import these instead of a router library, so the same screens run on
 * Next.js (see NextNavigationProvider) and in tests (see src/test/memoryNavigation.tsx). The
 * names and behaviour match what the screens were written against (React Router), so moving
 * routers did not change a single screen.
 */

import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { NavigationContext, useNavigation } from './context'
import { isActivePath, isExternal, isPlainLeftClick, resolveTo } from './links'
import type { NavigationValue } from './types'

export function NavigationProvider({
  value,
  children,
}: {
  value: NavigationValue
  children: ReactNode
}) {
  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
}

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string
  replace?: boolean
  preventScrollReset?: boolean
  state?: unknown
}

export function Link({
  to,
  replace,
  preventScrollReset,
  state,
  onClick,
  target,
  ...rest
}: LinkProps) {
  const { location, navigate } = useNavigation()
  const href = resolveTo(to, location)

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || !isPlainLeftClick(event)) return
    if (isExternal(href) || (target && target !== '_self')) return
    event.preventDefault()
    navigate(href, {
      ...(replace !== undefined ? { replace } : {}),
      ...(preventScrollReset !== undefined ? { preventScrollReset } : {}),
      ...(state !== undefined ? { state } : {}),
    })
  }

  return <a {...rest} href={href} target={target} onClick={handleClick} />
}

interface ActiveState {
  isActive: boolean
}

export interface NavLinkProps extends Omit<LinkProps, 'className' | 'style' | 'children'> {
  /** Active only on this exact path, not on the pages below it. */
  end?: boolean
  className?: string | ((state: ActiveState) => string | undefined)
  style?: CSSProperties | ((state: ActiveState) => CSSProperties | undefined)
  children?: ReactNode | ((state: ActiveState) => ReactNode)
}

export function NavLink({ end = false, className, style, children, ...rest }: NavLinkProps) {
  const { location } = useNavigation()
  const isActive = isActivePath(location.pathname, resolveTo(rest.to, location), end)
  const state = { isActive }
  const classes =
    typeof className === 'function'
      ? className(state)
      : [className, isActive ? 'active' : undefined].filter(Boolean).join(' ') || undefined
  return (
    <Link
      {...rest}
      {...(classes !== undefined ? { className: classes } : {})}
      {...(isActive ? { 'aria-current': 'page' as const } : {})}
      style={typeof style === 'function' ? style(state) : style}
    >
      {typeof children === 'function' ? children(state) : children}
    </Link>
  )
}

/** Redirects as soon as it renders (sign-in gates, finished checkouts, empty bags). */
export function Navigate({
  to,
  replace,
  state,
}: {
  to: string
  replace?: boolean
  state?: unknown
}) {
  const { navigate } = useNavigation()
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    navigate(to, {
      ...(replace !== undefined ? { replace } : {}),
      ...(state !== undefined ? { state } : {}),
    })
  }, [navigate, to, replace, state])
  return null
}
