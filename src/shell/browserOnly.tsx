'use client'

/**
 * Screens and frames that are still drawn in the browser only, as before the move to Next.js:
 * they read the bag, the session or the clock while they render, which the server cannot know.
 * The public pages that matter to visitors and search engines (the site frame, home and shop)
 * render on the server instead, with their data (src/server/prefetch.ts); the others move over
 * one build at a time.
 *
 * The server still renders each route's own server code (its metadata, 404s and redirects, its
 * structured data), so frames pass their page through on the server and only hold back their own
 * chrome; screens render nothing until the browser takes over.
 */
import { useSyncExternalStore, type ComponentType, type ReactNode } from 'react'

const subscribe = () => () => {}

/** False on the server and while the page hydrates; true from then on. */
export function useInBrowser(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}

/** A screen that renders nothing on the server. */
export function browserOnly<P extends object>(Screen: ComponentType<P>): ComponentType<P> {
  function BrowserOnlyScreen(props: P) {
    return useInBrowser() ? <Screen {...props} /> : null
  }
  BrowserOnlyScreen.displayName = `BrowserOnly(${Screen.displayName ?? Screen.name})`
  return BrowserOnlyScreen
}

/** A frame (header, footer…) drawn in the browser; on the server only its page passes through. */
export function browserFrame(
  Frame: ComponentType<{ children: ReactNode }>,
): ComponentType<{ children: ReactNode }> {
  function BrowserFrame({ children }: { children: ReactNode }) {
    return useInBrowser() ? <Frame>{children}</Frame> : <>{children}</>
  }
  BrowserFrame.displayName = `BrowserFrame(${Frame.displayName ?? Frame.name})`
  return BrowserFrame
}
