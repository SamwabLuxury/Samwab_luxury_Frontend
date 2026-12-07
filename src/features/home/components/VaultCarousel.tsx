import { HorizontalScroller, Media, Section, SectionHeader, type MediaAsset } from '@/shared/ui'

export interface CarouselTile {
  id: string
  label: string
  href: string
  image: MediaAsset
}

interface VaultCarouselProps {
  title: string
  tiles: readonly CarouselTile[]
}

/** Titled row of image tiles that scrolls sideways, e.g. "Shop the vault". */
export function VaultCarousel({ title, tiles }: VaultCarouselProps) {
  return (
    <Section className="max-md:pt-10 max-md:pb-2">
      <SectionHeader title={title} />
      <HorizontalScroller
        className="mt-5 md:mt-8"
        itemClassName="w-[150px] md:w-[220px]"
        items={tiles}
        getKey={(tile) => tile.id}
        renderItem={(tile) => (
          <a href={tile.href} className="group block">
            <Media
              asset={tile.image}
              className="aspect-[3/4] md:aspect-[4/5]"
              imageClassName="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
            <span className="mt-3 block text-[13px] tracking-[0.14em] text-ink uppercase md:mt-2 md:text-micro">
              {tile.label}
            </span>
          </a>
        )}
      />
    </Section>
  )
}
