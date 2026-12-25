/**
 * The site's Content Security Policy (F39, pre-launch check 12 Dec, item 7): which other sites a
 * page may load scripts, styles, fonts, photos and frames from. If someone ever slips a script
 * into a page, the browser refuses to run it from anywhere not listed here.
 *
 * Sent as Content-Security-Policy-Report-Only first: browsers block nothing, they only report
 * what the policy *would* have blocked to /csp-report, which writes it to Cloudflare's Worker
 * logs. Once those reports are clean (a week or two of real visits, checkout included), the
 * header becomes Content-Security-Policy and the policy is enforced.
 *
 * Sources, each from its official guide:
 * - Stripe.js and the Payment Element, with 3D Secure and Link (docs.stripe.com/security/guide).
 * - Piece photos from Cloudinary (res.cloudinary.com), the only photo host.
 * - Google Fonts: the stylesheet from fonts.googleapis.com, the files from fonts.gstatic.com.
 * - blob: for a photo's preview before it uploads (the sell flow's slots and camera) and the
 *   recovery-codes download; data: for small inline images and fonts.
 *
 * Next.js writes small inline scripts and styles into every page, so 'unsafe-inline' stays for
 * now; moving those to nonces is the step before enforcing. Development adds 'unsafe-eval',
 * which Next's hot reload needs.
 */

export const REPORT_PATH = '/csp-report'

const STRIPE_SCRIPTS = ['https://js.stripe.com', 'https://*.js.stripe.com']
const STRIPE_FRAMES = [...STRIPE_SCRIPTS, 'https://hooks.stripe.com']
const LINK = ['https://link.com', 'https://*.link.com']

export function contentSecurityPolicy(
  development = process.env.NODE_ENV === 'development',
): string {
  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(development ? ["'unsafe-eval'"] : []),
      ...STRIPE_SCRIPTS,
    ],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https://res.cloudinary.com',
      'https://*.stripe.com',
      'https://*.link.com',
    ],
    'media-src': ["'self'", 'blob:'],
    'connect-src': ["'self'", 'https://api.stripe.com', ...LINK],
    'frame-src': [...STRIPE_FRAMES, ...LINK],
    'worker-src': ["'self'", 'blob:'],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
    'report-uri': [REPORT_PATH],
    'report-to': ['csp'],
  }
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(' ')}`)
    .join('; ')
}

/** The headers for every page: the policy (report only, for now) and where reports go. */
export function contentSecurityHeaders(development?: boolean) {
  return [
    { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy(development) },
    { key: 'Reporting-Endpoints', value: `csp="${REPORT_PATH}"` },
  ]
}
