/** History state for one page address, kept in this browser tab (Next.js has no history state). */

const STATE_PREFIX = 'samwab.nav.state:'

/** Keeps `state` for one address in this browser tab, so it survives a reload like history state. */
export function rememberState(url: string, state: unknown): void {
  try {
    if (state === undefined) window.sessionStorage.removeItem(STATE_PREFIX + url)
    else window.sessionStorage.setItem(STATE_PREFIX + url, JSON.stringify(state))
  } catch {
    // Private mode or storage full: the state is simply not kept.
  }
}

export function recallState(url: string): unknown {
  try {
    const raw = window.sessionStorage.getItem(STATE_PREFIX + url)
    return raw === null ? null : (JSON.parse(raw) as unknown)
  } catch {
    return null
  }
}
