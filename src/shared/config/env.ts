/**
 * Single, typed entry point for runtime configuration.
 *
 * Browser-visible settings are NEXT_PUBLIC_ variables; Next.js writes their values into the
 * build. To choose between placeholder and API data, compare
 * `process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'` where the choice is made (not `env.dataSource`):
 * the build then sees a constant and leaves the placeholder data out of the live site.
 */
export type DataSource = 'mock' | 'api'

export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? 'Samwab',
  mode: process.env.NODE_ENV,
  isDev: process.env.NODE_ENV === 'development',
  isProd: process.env.NODE_ENV === 'production',
  /**
   * Where catalog data comes from. "mock" (the default) uses the placeholder data in each
   * feature; "api" calls the Samwab API.
   */
  dataSource: (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? 'api' : 'mock') as DataSource,
  /**
   * Stripe's publishable key (pk_test_… on the sandbox) for the card step at checkout. Public by
   * design; empty means payments can't be taken on this build.
   */
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
  /** The site's public address, for canonical links, link previews and the sitemap. */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://samwabluxury.com').replace(/\/+$/, ''),
} as const
