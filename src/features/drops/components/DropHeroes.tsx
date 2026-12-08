import { EmailSignupForm } from '@/features/newsletter'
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

/** Before the reveal: countdown and sign-up. */
export function TeaserHero({ drop, image }: HeroProps) {
  const opensAt = new Date(drop.opensAt)
  return (
    <ImageBanner
      phoneInset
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
      phoneInset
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
/** The drop has closed; says when the next one opens, once it's announced. */
export function RecapHero({ drop, image, next }: HeroProps & { next?: Drop | null | undefined }) {
  return (
    <ImageBanner
      phoneInset
      image={image}
      eyebrow={`${formatDropLabel(drop)} · Closed`}
      title="Now in their hands."
    >
      <p className={bodyClass}>
        Every piece found its next owner.
        {next && ` The next drop opens ${formatDropTime(new Date(next.opensAt))}.`}
      </p>
    </ImageBanner>
  )
}
