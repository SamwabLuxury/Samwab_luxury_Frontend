'use client'

import { RootLayout as SiteFrame } from '../layouts/RootLayout'
import { browserFrame } from '../browserOnly'

/** The site's header, footer, concierge and account dialogs around a page. */
export const RootLayout = browserFrame(SiteFrame)
