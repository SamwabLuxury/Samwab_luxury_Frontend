/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string
  /** "api" to use the Samwab API; anything else uses mock data. */
  readonly VITE_DATA_SOURCE?: string
  /** Origin of the API when it is not forwarded through this site. Usually left empty. */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
