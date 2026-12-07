import type { Metadata } from 'next'
import { DEFAULT_TITLE, pageMetadata } from '@/seo/site'
import { HomeScreen } from '@/shell/screens/home'

export const metadata: Metadata = {
  ...pageMetadata({ title: DEFAULT_TITLE, path: '/' }),
  title: { absolute: DEFAULT_TITLE },
}

export default function Page() {
  return <HomeScreen />
}
