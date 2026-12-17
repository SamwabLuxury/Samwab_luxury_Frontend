import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { SellBagCameraScreen } from '@/shell/screens/sell-bag'

export const metadata: Metadata = privateMetadata('Your phone is the camera')

export default function Page() {
  return <SellBagCameraScreen />
}
