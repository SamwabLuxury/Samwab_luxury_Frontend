/**
 * What search engines and chat apps (WhatsApp, Instagram, X) read about each page: its title,
 * description, link preview and robots rules. Built on the server; the wording is the site's own.
 */
import type { Metadata } from 'next'
import { env } from '@/shared/config/env'

export const SITE_NAME = 'Samwab'
export const DEFAULT_TITLE = 'Samwab — Authenticated luxury, by the drop'
export const DEFAULT_DESCRIPTION =
  'Pre-owned luxury you can check for yourself. Authenticated by LegitApp, 12 hours to ask for a return, and a full refund if it’s ever found not genuine.'
/** Shown when a page has no photo of its own (1200 × 630 crop of the home banner). */
export const DEFAULT_IMAGE = '/images/og/samwab.jpg'

/**
 * The site's link preview: a JPEG of 1200 × 630 under 100 kB, with its size stated, as
 * WhatsApp, iMessage, Facebook and LinkedIn expect (they don't reliably show AVIF or WebP).
 */
const DEFAULT_PREVIEW = {
  url: DEFAULT_IMAGE,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
  alt: SITE_NAME,
} as const

export const absoluteUrl = (path: string) => new URL(path, `${env.siteUrl}/`).toString()

interface PageSeo {
  title: string
  description?: string
  /** The page's own address, e.g. "/shop" (its canonical link). */
  path: string
  image?: { url: string; alt: string } | null
  /** Keep the page out of search results (members' pages, checkout, one-off links). */
  noindex?: boolean
  type?: 'website' | 'article'
}

/** Metadata for one page, with its canonical link and link preview. */
export function pageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image,
  noindex = false,
  type = 'website',
}: PageSeo): Metadata {
  const images = image ? [{ url: image.url, alt: image.alt }] : [DEFAULT_PREVIEW]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type,
      images,
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image', title, description, images: images.map((i) => i.url) },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  }
}

/** For members' pages and private links: a plain title, never indexed. */
export function privateMetadata(title: string): Metadata {
  return { title, robots: { index: false, follow: false } }
}

/** The whole site's defaults (root layout). */
export const siteMetadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: DEFAULT_TITLE, template: `%s · ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  // F27: the designer's "S" hallmark (was the Vite starter's logo).
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_PREVIEW],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_IMAGE],
  },
}
