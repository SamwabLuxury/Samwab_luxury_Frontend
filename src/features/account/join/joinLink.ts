export const JOIN_PARAM = 'join'

export interface JoinState {
  /** Email to start with, e.g. from "Create an account with this email". */
  joinEmail?: string
  /** Members-only page to open once the account exists. */
  returnTo?: string
}

/** A link that opens "Join Samwab" over `page` (a path, with or without a query). */
export function joinLink(
  page: string,
  email = '',
  returnTo?: string,
): { to: string; state: JoinState } {
  const url = new URL(page, 'http://samwab.local')
  url.searchParams.set(JOIN_PARAM, 'open')
  return {
    to: `${url.pathname}${url.search}`,
    state: { ...(email ? { joinEmail: email } : {}), ...(returnTo ? { returnTo } : {}) },
  }
}
