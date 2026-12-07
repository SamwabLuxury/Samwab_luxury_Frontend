import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { TrackScreen } from '@/shell/screens/track'

export const metadata: Metadata = privateMetadata('Where is it now?')

export default function Page() {
  return <TrackScreen />
}
