import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    // Tests always run on placeholder data, whatever .env.local chooses for development.
    env: { NEXT_PUBLIC_DATA_SOURCE: 'mock' },
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    testTimeout: 20_000,
    exclude: [...configDefaults.exclude, '.next/**', '.open-next/**'],
  },
})
