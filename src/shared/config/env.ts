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
   * Origin the API is called on. Empty means this site's own origin: in development Vite
   * forwards /api and /_allauth to the API, so login cookies stay first-party.
   */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
} as const
