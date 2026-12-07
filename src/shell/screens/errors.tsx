'use client'

import { NotFoundPage } from '../errors/NotFoundPage'
import { RouteErrorPage as RouteErrorScene } from '../errors/RouteErrorPage'
import { RootLayout as SiteFrame } from '../layouts/RootLayout'
import { browserOnly } from '../browserOnly'

/** A page failed while rendering: say so, and offer to retry (Next.js error boundaries). */
export const RouteErrorPage = browserOnly(RouteErrorScene)

/** The 404 scene alone, inside a part of the site that already has its frame (notFound() in a page). */
export const NotFoundPageScreen = browserOnly(NotFoundPage)

/** The 404 page with the site's header and footer (unknown addresses). */
export const NotFoundScreen = browserOnly(function NotFound() {
  return (
    <SiteFrame>
      <NotFoundPage />
    </SiteFrame>
  )
})
