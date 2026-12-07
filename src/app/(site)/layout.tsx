import type { ReactNode } from 'react'
import { RootLayout } from '@/shell/screens/site-frame'

export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>
}
