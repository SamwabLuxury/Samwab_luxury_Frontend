import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/seo/site'

/** Shop pages are open to search engines; members' pages, checkout and the API are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/_allauth/',
        '/account',
        '/my-vault',
        '/orders/',
        '/checkout',
        '/bag',
        '/sell',
        '/bid',
        '/sign-in',
        '/mailing-list/',
        '/track',
      ],
    },
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
