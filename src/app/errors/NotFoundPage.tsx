import { Link } from 'react-router'
import { routes } from '@/shared/config'
import { buttonStyles, ErrorScene, imageAsset, TextLink } from '@/shared/ui'

const image = imageAsset('home/authentication.webp', 'Bags on a shelf', 'stone')

export function NotFoundPage() {
  return (
    <ErrorScene
      image={image}
      word="404"
      title="This page isn’t in the vault."
      body="The link may be old, or the piece may have moved."
      actions={
        <>
          <Link to={routes.home} className={buttonStyles({ variant: 'outline-light', size: 'sm' })}>
            Shop the current drop
          </Link>
          <Link
            to={routes.track}
            className={buttonStyles({ variant: 'outline-light', size: 'sm' })}
          >
            Track an order
          </Link>
        </>
      }
      note={
        <>
          Rather talk to someone?{' '}
          <TextLink to={routes.concierge} className="text-[10px] text-white decoration-white/50">
            Message the concierge on WhatsApp
          </TextLink>
        </>
      }
    />
  )
}
