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
    <Section>
      <SectionHeader title={title} />
      <HorizontalScroller
        className="mt-8"
        items={tiles}
        getKey={(tile) => tile.id}
        renderItem={(tile) => (
          <a href={tile.href} className="group block">
            <Media
              asset={tile.image}
              className="aspect-[4/5]"
              imageClassName="transition-transform duration-500 group-hover:scale-105"
            />
            <span className="mt-2 block text-micro tracking-[0.14em] text-ink uppercase">
              {tile.label}
            </span>
          </a>
        )}
      />
    </Section>
  )
}
