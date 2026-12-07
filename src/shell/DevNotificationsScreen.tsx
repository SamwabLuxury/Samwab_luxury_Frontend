'use client'

import dynamic from 'next/dynamic'

/** Previews of every email and WhatsApp message; its code (and react-dom/server) loads only here. */
export const DevNotificationsScreen = dynamic(
  () => import('@/features/notifications').then((module) => module.NotificationsPreviewPage),
  { ssr: false },
)
