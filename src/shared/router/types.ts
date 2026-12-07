export interface NavigateOptions {
  /** Replace the current history entry instead of adding one. */
  replace?: boolean
  /** Keep the scroll position (filters, tabs, drawers). */
  preventScrollReset?: boolean
  /** Data for the next page that does not belong in the URL (kept per page, per browser tab). */
  state?: unknown
}

export interface Location {
  pathname: string
  /** "" or "?a=b". */
  search: string
  /** "" or "#section". */
  hash: string
  state: unknown
  /** Changes on every navigation, even to the same address. */
  key: string
}

export interface NavigationValue {
  location: Location
  params: Readonly<Record<string, string | undefined>>
  navigate: (to: string, options?: NavigateOptions) => void
}
