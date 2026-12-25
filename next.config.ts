import type { NextConfig } from 'next'
import type { Redirect } from 'next/dist/lib/load-custom-routes'
import { contentSecurityHeaders } from './src/server/contentSecurityPolicy'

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
  // F39: which sites a page may load from, reported (not yet enforced). See the file's notes.
  ...contentSecurityHeaders(),
]

/**
 * The Samwab camera (F20) is the one page allowed to use the camera, and only for this site.
 * Next applies every matching rule in order, so this later rule replaces the header above.
 */
const CAMERA_PAGES = '/sell/camera/:token'
const cameraPolicy = {
  key: 'Permissions-Policy',
  value: 'camera=(self), microphone=(), geolocation=()',
}

/**
 * F23: one address for the site, https://samwabluxury.com. Sign-ups from
 * http://www.samwabluxury.com were refused by the API as an untrusted origin (18 Dec), so
 * "www" and plain "http" visits move there first, keeping the page and its query string.
 * Cloudflare says how she came in `x-forwarded-proto` (and `cf-visitor`); "Always Use HTTPS"
 * in Cloudflare does the same for http, and this covers it while that is off.
 */
const SITE = 'https://samwabluxury.com'
const OUR_HOSTS = '(?:www\\.)?samwabluxury\\.com'
const CANONICAL: Redirect[] = [
  {
    source: '/:path*',
    has: [{ type: 'host', value: 'www\\.samwabluxury\\.com' }],
    destination: `${SITE}/:path*`,
    permanent: true,
  },
  {
    source: '/:path*',
    has: [
      { type: 'host', value: OUR_HOSTS },
      { type: 'header', key: 'x-forwarded-proto', value: 'http' },
    ],
    destination: `${SITE}/:path*`,
    permanent: true,
  },
  {
    source: '/:path*',
    has: [
      { type: 'host', value: OUR_HOSTS },
      { type: 'header', key: 'cf-visitor', value: '.*"scheme":"http".*' },
    ],
    destination: `${SITE}/:path*`,
    permanent: true,
  },
]

/** The sell flow before F18 had these addresses; old links and bookmarks still reach them. */
const OLD_SELL_ADDRESSES: Array<[string, string]> = [
  ['/sell/piece', '/sell/new'],
  ['/sell/photographs', '/sell/new'],
  ['/sell/condition', '/sell/new'],
  ['/sell/declare', '/sell/new'],
  ['/sell/price', '/sell/new'],
  ['/sell/listed', '/sell'],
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
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: CAMERA_PAGES, headers: [cameraPolicy] },
    ]
  },
  async redirects() {
    return [
      ...CANONICAL,
      ...OLD_SELL_ADDRESSES.map(([source, destination]) => ({
        source,
        destination,
        permanent: false,
      })),
    ]
  },
}

export default nextConfig
