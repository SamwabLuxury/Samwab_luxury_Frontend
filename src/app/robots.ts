import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/seo/site'

/** Shop pages are open to search engines; members' pages, checkout and the API are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // '/sell' below would also block the public /sell-with-us (rules match by prefix); the
      // longer Allow wins for Google and Bing, so the page stays open (F16).
      allow: ['/', '/sell-with-us'],
      disallow: [
        '/api/',
        '/_allauth/',
        '/account',
        '/my-vault',
        '/orders/',
        '/checkout',
        '/messages',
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
