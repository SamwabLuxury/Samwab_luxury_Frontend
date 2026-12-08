import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Container } from './Container'
import { Eyebrow } from './Eyebrow'
import { Media } from './Media'
import type { MediaAsset } from './mediaAsset'

export type ImageBannerSize = 'hero' | 'banner' | 'panel'

interface ImageBannerProps {
  image: MediaAsset
  title: ReactNode
  /** A string renders as a light eyebrow; pass a node for custom treatments (e.g. a pill). */
  eyebrow?: ReactNode
  /** Body copy, countdowns, forms or buttons below the title. */
  children?: ReactNode
  /** `hero` is a full-width page opener; `panel` is a half-width promo tile. */
  size?: ImageBannerSize
  titleAs?: 'h1' | 'h2' | 'h3'
  imageClassName?: string
  className?: string
  /**
   * Phones: the photograph sits inside a dark panel above the copy instead of behind it
   * (Figma 01 · Home drop states · mobile), so light photos never sit under white text.
   */
  phoneInset?: boolean
}

const frame: Record<ImageBannerSize, string> = {
  hero: 'h-[560px] md:h-[620px]',
  banner: 'h-[380px] md:h-[440px]',
  panel: 'h-[420px] md:h-[440px]',
}

const overlay: Record<ImageBannerSize, string> = {
  hero: 'bg-gradient-to-r from-black/50 via-black/20 to-transparent',
  banner: 'bg-gradient-to-r from-black/55 via-black/25 to-black/5',
  panel: 'bg-gradient-to-t from-black/45 to-transparent',
}

const titleSize: Record<ImageBannerSize, string> = {
  hero: 'text-5xl leading-[1.05] md:text-[64px]',
  banner: 'text-5xl leading-[1.05] md:text-6xl',
  panel: 'text-[46px] leading-[1.05] md:text-4xl md:leading-10',
}

/** Full-bleed photograph with copy anchored to the lower left. */
export function ImageBanner({
  image,
  title,
  eyebrow,
  children,
  size = 'hero',
  titleAs: Title = size === 'panel' ? 'h2' : 'h1',
  imageClassName,
  className,
  phoneInset = false,
}: ImageBannerProps) {
  const content = (
    <div className="max-w-3xl">
      {typeof eyebrow === 'string' ? (
        <Eyebrow tone="light" className={size === 'panel' ? 'mb-2' : 'mb-4'}>
          {eyebrow}
        </Eyebrow>
      ) : (
        eyebrow
      )}
      <Title className={cn('font-serif font-light tracking-tight', titleSize[size])}>{title}</Title>
      {children}
    </div>
  )

  return (
    <section
      className={cn(
        'relative isolate overflow-hidden bg-espresso text-white',
        frame[size],
        phoneInset && 'max-md:h-auto',
        className,
      )}
    >
      <Media
        asset={image}
        priority={size !== 'panel'}
        className={cn(
          'absolute inset-0 -z-10',
          phoneInset &&
            'max-md:relative max-md:inset-auto max-md:z-0 max-md:mx-4 max-md:mt-4 max-md:aspect-[16/9]',
        )}
        imageClassName={imageClassName}
      />
      <div
        aria-hidden
        className={cn('absolute inset-0 -z-10', overlay[size], phoneInset && 'max-md:hidden')}
      />
      {size !== 'panel' ? (
        <Container
          className={cn(
            'flex h-full flex-col justify-end pb-16 md:pb-24',
            phoneInset && 'max-md:pt-6 max-md:pb-10',
          )}
        >
          {content}
        </Container>
      ) : (
        <div className="flex h-full items-end px-4 pb-10 md:p-10 xl:px-[72px] xl:pb-14">
          {content}
        </div>
      )}
    </section>
  )
}
