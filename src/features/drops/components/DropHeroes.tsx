import { EmailSignupForm } from '@/features/newsletter'
import { capitalise, spellCount } from '@/shared/lib/text'
import { buttonStyles, ImageBanner, type MediaAsset } from '@/shared/ui'
import { useCountdown } from '../hooks/useCountdown'
import { formatDropTime } from '../lib/countdown'
import { formatDropLabel } from '../lib/dropLabel'
import type { Drop } from '../types'
import { CountdownDisplay } from './CountdownDisplay'

interface HeroProps {
  drop: Drop
  image: MediaAsset
}

const bodyClass = 'mt-4 max-w-md text-sm leading-relaxed text-white/80'

/** The drop is on sale. */
export function LiveHero({ drop, image, ctaHref = '#drop' }: HeroProps & { ctaHref?: string }) {
  return (
    <ImageBanner
      image={image}
      eyebrow={`${formatDropLabel(drop)} · Now open`}
      title={`${drop.title}.`}
    >
      <p className={bodyClass}>
        {capitalise(spellCount(drop.pieces.length))} pieces chosen for the way they’ll be used, not
        the way they’re photographed. Each one passported and checked before it leaves the vault.
      </p>
      <a
        href={ctaHref}
        className={buttonStyles({ variant: 'light', size: 'sm', className: 'mt-7' })}
      >
        Shop the drop
      </a>
    </ImageBanner>
  )
}

/** Before the reveal: countdown and sign-up. */
export function TeaserHero({ drop, image }: HeroProps) {
  const opensAt = new Date(drop.opensAt)
  return (
    <ImageBanner
      image={image}
      imageClassName="scale-110 blur-md"
      eyebrow="Coming"
      title={`${formatDropTime(opensAt)}.`}
    >
      <CountdownDisplay target={opensAt} />
      <EmailSignupForm variant="hero" placeholder="Email address" className="mt-6 max-w-sm" />
    </ImageBanner>
  )
}

/** The list is in; everyone else is counting down. */
export function EarlyAccessHero({
  drop,
  image,
  ctaHref = '#drop',
}: HeroProps & { ctaHref?: string }) {
  const opensAt = new Date(drop.opensAt)
  const { totalHours, minutes } = useCountdown(opensAt)
  return (
    <ImageBanner
      image={image}
      eyebrow={
        <p className="mb-5 inline-flex rounded-full border border-gold-soft/60 px-3 py-1 text-micro tracking-[0.14em] text-gold-soft uppercase">
          Early access · You’re on the list
        </p>
      }
      title={`${formatDropLabel(drop)} is open to the list.`}
    >
      <p className="mt-4 font-mono text-xs text-white/80">
        Everyone else: {formatDropTime(opensAt)} · {totalHours} h {minutes} m
      </p>
      <a
        href={ctaHref}
        className={buttonStyles({ variant: 'outline-light', size: 'sm', className: 'mt-7' })}
      >
        Shop early access
      </a>
    </ImageBanner>
  )
}

/** After the drop closes, pointing at the next one. */
export function RecapHero({ drop, image, next }: HeroProps & { next: Drop }) {
  return (
    <ImageBanner
      image={image}
      eyebrow={`${formatDropLabel(drop)} · Closed`}
      title="Now in their hands."
    >
      <p className={bodyClass}>
        Every piece found its next owner. The next drop opens{' '}
        {formatDropTime(new Date(next.opensAt))}.
      </p>
    </ImageBanner>
  )
}
