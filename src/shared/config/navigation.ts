import { env } from './env'
import { paths, routes } from './routes'

export interface NavItem {
  label: string
  to: string
  /** Other pages this item is shown as active on, e.g. Sell on /sell-with-us. */
  activeOn?: readonly string[]
}

export interface NavGroup {
  title: string
  links: readonly NavItem[]
}

/** Primary menu under the logo. */
export const mainNavigation: readonly NavItem[] = [
  { label: 'Shop', to: routes.shop },
  { label: 'Sell', to: routes.sell, activeOn: [routes.sellWithUs] },
  { label: 'The Vault', to: routes.vault },
  { label: 'Verify a piece', to: routes.verify },
  { label: 'Journal', to: routes.journal },
]

/** Link columns in the footer. */
export const footerNavigation: readonly NavGroup[] = [
  {
    title: 'Shop',
    links: [
      { label: 'The current drop', to: `${routes.shop}#drop-pieces` },
      { label: 'All pieces', to: routes.shop },
      { label: 'Jewellery', to: routes.shop },
      { label: 'Journal', to: routes.journal },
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
      { label: 'Sell with us', to: routes.sellWithUs },
      { label: 'Official channels', to: paths.trust('channels') },
      { label: 'Our story', to: routes.journal },
    ],
  },
]
