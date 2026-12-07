'use client'

import { RouteErrorPage } from '@/shell/screens/errors'

/** A page in this part of the site failed while rendering: say so, and offer to retry. */
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return <RouteErrorPage error={error} onRetry={reset} />
}
