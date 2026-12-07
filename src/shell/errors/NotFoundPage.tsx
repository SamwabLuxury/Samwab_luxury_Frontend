import { Link } from '@/shared/router'
import { routes } from '@/shared/config'
import { buttonStyles, ErrorScene, imageAsset, TextLink } from '@/shared/ui'

const image = imageAsset('home/birkin-gold-togo.jpg', 'A tan Birkin with gold hardware', 'stone')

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
            to={routes.verify}
            className={buttonStyles({ variant: 'outline-light', size: 'sm' })}
          >
            Check a passport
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
