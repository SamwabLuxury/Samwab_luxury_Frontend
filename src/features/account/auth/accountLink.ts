export const ACCOUNT_PARAM = 'account'

export const ACCOUNT_MODES = ['sign-in', 'join', 'reset'] as const
export type AccountMode = (typeof ACCOUNT_MODES)[number]

export function isAccountMode(value: string | null): value is AccountMode {
  return ACCOUNT_MODES.includes(value as AccountMode)
}

/** Carried in the location state while the account modal is open. */
export interface AccountState {
  /** Email to start with, e.g. "Create an account with this email". */
  email?: string
  /** Where to go once signed in, e.g. the members-only page that asked for it. */
  from?: string
}

/**
 * A link that opens the account modal over `page` (a path, with or without a query):
 * signing in, joining, or resetting a password.
 */
export function accountLink(
  page: string,
  mode: AccountMode,
  state: AccountState = {},
): { to: string; state: AccountState } {
  const url = new URL(page, 'http://samwab.local')
  url.searchParams.set(ACCOUNT_PARAM, mode)
  return { to: `${url.pathname}${url.search}`, state }
}

/** The same page with the modal closed. */
export function withoutAccountParam(pathname: string, search: string): string {
  const params = new URLSearchParams(search)
  params.delete(ACCOUNT_PARAM)
  const query = params.toString()
  return `${pathname}${query ? `?${query}` : ''}`
}
