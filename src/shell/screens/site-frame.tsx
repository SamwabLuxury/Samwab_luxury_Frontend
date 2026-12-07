'use client'

import { RootLayout as SiteFrame } from '../layouts/RootLayout'

/**
 * The site's header, footer, tab bar, concierge and account dialogs around a page. Rendered on
 * the server too (F3): what only this device knows (the bag, orders on their way) fills in once
 * the page runs in the browser (see SiteHeader).
 */
export const RootLayout = SiteFrame
