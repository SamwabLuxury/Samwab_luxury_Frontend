import { padNumber } from '@/shared/lib/text'
import { Media, Section, SectionHeader } from '@/shared/ui'
import type { TeaserPiece } from '../types'

interface TeaserGridProps {
  pieces: readonly TeaserPiece[]
  title?: string
  aside?: string
}

/** Blurred, numbered previews before a drop is revealed. */
export function TeaserGrid({ pieces, title = 'What’s under the cloth', aside }: TeaserGridProps) {
  return (
    <Section>
      <SectionHeader title={title} aside={aside} />
      <ul className="mt-8 grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
        {pieces.map((piece, index) => (
          <li key={piece.id}>
            <Media
              asset={piece.image}
              className="aspect-[16/17]"
              imageClassName="scale-110 blur-xl"
            />
            <p className="mt-2 font-mono text-micro text-muted">{padNumber(index + 1)}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
