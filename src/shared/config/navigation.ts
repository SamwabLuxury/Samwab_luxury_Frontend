import { env } from './env'
import { paths, routes } from './routes'

export interface NavItem {
  label: string
  to: string
}

export interface NavGroup {
  title: string
  links: readonly NavItem[]
}

/** Primary menu under the logo. */
export const mainNavigation: readonly NavItem[] = [
  { label: 'Shop', to: routes.shop },
  { label: 'How we check', to: paths.trust('how-we-check') },
  { label: 'Returns', to: paths.trust('returns') },
  { label: 'Track an order', to: routes.track },
]

/** Link columns in the footer. */
export const footerNavigation: readonly NavGroup[] = [
  {
    title: 'Shop',
    links: [
      { label: 'The current drop', to: `${routes.shop}#drop-pieces` },
      { label: 'All pieces', to: routes.shop },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Track an order', to: routes.track },
      { label: 'Returns', to: paths.trust('returns') },
      { label: 'How we check', to: paths.trust('how-we-check') },
      { label: 'Concierge on WhatsApp', to: routes.concierge },
    ],
  },
  {
    title: env.appName,
    links: [
      { label: 'Official channels', to: paths.trust('channels') },
      { label: 'Not affiliated', to: paths.trust('not-affiliated') },
    ],
  },
]
