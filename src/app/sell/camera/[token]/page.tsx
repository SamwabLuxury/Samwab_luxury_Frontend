import type { Metadata } from 'next'
import { privateMetadata } from '@/seo/site'
import { PhoneCameraScreen } from '@/shell/screens/sell-camera'

export const metadata: Metadata = privateMetadata('Samwab camera')

/** Her phone's camera, opened from the QR code: outside the selling desk, no sign-in needed. */
export default function Page() {
  return <PhoneCameraScreen />
}
