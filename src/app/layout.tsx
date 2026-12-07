import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { siteMetadata } from '@/seo/site'
import { ClientRoot } from '@/shell/ClientRoot'
import '@/shell/styles/globals.css'

export const metadata: Metadata = siteMetadata

// Every page is rendered when asked for: each answers with its own status (404s, redirects) and
// metadata from the live API; the frame, home and shop arrive with their content
// (src/server/prefetch.ts), the other screens still draw in the browser.
export const dynamic = 'force-dynamic'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the phone tab bar sit above the iPhone home indicator (env(safe-area-inset-bottom)).
  viewportFit: 'cover',
  themeColor: '#2c1712',
}

const FONTS =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=IBM+Plex+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={FONTS} rel="stylesheet" />
      </head>
      <body>
        <ClientRoot>{children}</ClientRoot>
      </body>
    </html>
  )
}
