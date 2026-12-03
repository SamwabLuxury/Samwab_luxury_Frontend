/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string
  /** "api" to use the Samwab API; anything else uses mock data. */
  readonly VITE_DATA_SOURCE?: string
  /** Stripe publishable key for the checkout's card step (pk_test_… on the sandbox). */
  readonly VITE_STRIPE_PUBLISHABLE_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
