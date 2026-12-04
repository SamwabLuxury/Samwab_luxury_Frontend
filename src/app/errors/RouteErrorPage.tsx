import { useState } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { env, routes } from '@/shared/config'
import { Button, ErrorScene, imageAsset, TextLink } from '@/shared/ui'
import { NotFoundPage } from './NotFoundPage'

const image = imageAsset('home/chanel-flap-black.jpg', 'A black caviar Chanel Classic Flap', 'mist')

/** Rendered by the router when a route throws while loading or rendering. */
export function RouteErrorPage() {
  const error = useRouteError()
  // A short reference the member can quote to the concierge.
  const [reference] = useState(() => Date.now().toString(36).slice(-6).toUpperCase())

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  const details = env.isDev && error instanceof Error ? error.message : undefined

  return (
    <ErrorScene
      image={image}
      word="Sorry."
      title="Something went wrong on our side."
      body={`Nothing you did, and your bag is saved. Try again in a minute. Ref. ${reference}${details ? ` · ${details}` : ''}`}
      actions={
        <>
          <Button variant="outline-light" size="sm" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <TextLink to={routes.status} className="text-[11px] text-white decoration-white/50">
            See service status
          </TextLink>
        </>
      }
      note={`Rather talk to someone? Message the concierge on WhatsApp, quoting ${reference}.`}
    />
  )
}
