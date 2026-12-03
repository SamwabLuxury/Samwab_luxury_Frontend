/**
 * Single, typed entry point for runtime configuration.
 * Never read `import.meta.env` directly elsewhere in the app.
 */
export type DataSource = 'mock' | 'api'

export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'Samwab',
  mode: import.meta.env.MODE,
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
  /**
   * Where catalog data comes from. "mock" (the default) uses the placeholder data in each
   * feature; "api" calls the Samwab API.
   */
  dataSource: (import.meta.env.VITE_DATA_SOURCE === 'api' ? 'api' : 'mock') as DataSource,
  /**
   * Stripe's publishable key (pk_test_… on the sandbox) for the card step at checkout. Public by
   * design; empty means payments can't be taken on this build.
   */
  stripePublishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '',
} as const
