import type { MouseEvent } from 'react'
import type { Location } from './types'

export function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.altKey && !event.ctrlKey && !event.shiftKey
}

export function isExternal(to: string): boolean {
  return /^[a-z][a-z0-9+.-]*:/i.test(to) || to.startsWith('//')
}

/** Resolves "?concierge=open" or "#part" against the current page, as a browser would. */
export function resolveTo(to: string, location: Location): string {
  if (to.startsWith('?')) return `${location.pathname}${to}`
  if (to.startsWith('#')) return `${location.pathname}${location.search}${to}`
  return to
}

function pathOf(to: string): string {
  const cut = to.search(/[?#]/)
  return cut === -1 ? to : to.slice(0, cut)
}

/** Whether `to` is the current page (or, without `end`, a page above it). */
export function isActivePath(pathname: string, to: string, end = false): boolean {
  const target = pathOf(to).replace(/\/+$/, '') || '/'
  const current = pathname.replace(/\/+$/, '') || '/'
  if (current === target) return true
  if (end) return false
  return current.startsWith(target) && current.charAt(target === '/' ? 1 : target.length) === '/'
}
