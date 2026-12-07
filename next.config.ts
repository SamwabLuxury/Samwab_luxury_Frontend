import type { NextConfig } from 'next'

// Variables from the Vite days do nothing in Next.js. Say so, instead of silently ignoring them.
const viteLeftovers = Object.keys(process.env).filter((name) => name.startsWith('VITE_'))
if (viteLeftovers.length > 0) {
  console.warn(
    `\n⚠ Ignored (Vite names): ${viteLeftovers.join(', ')}. ` +
      'Rename them as in .env.example (VITE_DATA_SOURCE → NEXT_PUBLIC_DATA_SOURCE, and so on).\n',
  )
}

/** Security headers for every page (the API's own come from the backend). */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Django's addresses end in "/" (/api/v1/listings/). Next would strip it and
  // send every API call round a redirect, so addresses are passed on as typed.
  // Pages set a canonical link, so /shop/ and /shop still count as one page.
  skipTrailingSlashRedirect: true,
  images: {
    // Piece photos come sized from Cloudinary (thumb, medium, zoom); the site's own photos are
    // pre-built as AVIF and WebP. Nothing is resized at request time.
    unoptimized: true,
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
