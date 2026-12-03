import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type ProxyOptions } from 'vite'
import { defineConfig } from 'vitest/config'

const DEFAULT_API_ORIGIN = 'https://samwab-luxury-backnd.onrender.com'

/**
 * The API logs in with cookies and has no cross-site settings, so the browser must see it on this
 * site's origin. Requests are forwarded as if they came from the API's own origin, which its CSRF
 * check trusts, and cookies come back scoped to this site.
 */
function forwardTo(apiOrigin: string): ProxyOptions {
  return {
    target: apiOrigin,
    changeOrigin: true,
    cookieDomainRewrite: '',
    configure: (proxy) => {
      proxy.on('proxyReq', (request) => {
        if (request.getHeader('origin')) request.setHeader('origin', apiOrigin)
        const referer = request.getHeader('referer')
        if (typeof referer === 'string') {
          request.setHeader('referer', referer.replace(/^https?:\/\/[^/]+/, apiOrigin))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const apiOrigin = loadEnv(mode, process.cwd(), '').SAMWAB_API_ORIGIN || DEFAULT_API_ORIGIN

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      tsconfigPaths: true,
    },
    server: {
      proxy: {
        '/api': forwardTo(apiOrigin),
        '/_allauth': forwardTo(apiOrigin),
      },
    },
    test: {
      environment: 'jsdom',
      // Tests always run on placeholder data, whatever .env.local chooses for development.
      env: { VITE_DATA_SOURCE: 'mock' },
      setupFiles: ['./src/test/setup.ts'],
      css: true,
      testTimeout: 20_000,
    },
  }
})
