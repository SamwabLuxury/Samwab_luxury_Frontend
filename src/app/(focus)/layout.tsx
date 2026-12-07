import type { ReactNode } from 'react'
import { FocusLayout } from '@/shell/screens/focus-frame'

export default function Layout({ children }: { children: ReactNode }) {
  return <FocusLayout>{children}</FocusLayout>
}
