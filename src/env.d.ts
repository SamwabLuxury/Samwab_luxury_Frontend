/**
 * Every environment variable the site reads, with its type (so `NEXT_PUBLIC_DATA_SOURCE` is
 * 'mock' | 'api', not any string). Add a variable here before reading it anywhere.
 * Values: `.env.example` (local), `.env.production` (live, committed) and Cloudflare (secrets).
 * next.config.ts warns about leftover VITE_ variables, which Next.js ignores.
 */
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      readonly NODE_ENV: 'development' | 'production' | 'test'
      /** Built into the browser code. "mock" = placeholder data, "api" = the Samwab API. */
      readonly NEXT_PUBLIC_DATA_SOURCE?: 'mock' | 'api'
      readonly NEXT_PUBLIC_APP_NAME?: string
      /** The site's public address, e.g. https://samwabluxury.com (no trailing slash). */
      readonly NEXT_PUBLIC_SITE_URL?: string
      /** Stripe publishable key (pk_test_… in the sandbox). Public by design. */
      readonly NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string
      /** Server only: the Django API that /api and /_allauth are forwarded to. */
      readonly SAMWAB_API_ORIGIN?: string
      /** Server only, a Cloudflare secret: proves the visitor's address to the API. */
      readonly SAMWAB_PROXY_SECRET?: string
    }
  }
}

export {}
