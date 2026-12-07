import type { Metadata } from 'next'
import { NotFoundScreen } from '@/shell/screens/errors'

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
}

/** Unknown addresses, and pages that call notFound() (a missing piece, order or article). */
export default function NotFound() {
  return <NotFoundScreen />
}
