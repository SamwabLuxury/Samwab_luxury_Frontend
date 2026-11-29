import { ProductGrid, type Product } from '@/features/catalog'
import { buttonStyles, Section, SectionHeader } from '@/shared/ui'

interface DropPiecesSectionProps {
  title: string
  eyebrow?: string
  aside?: string
  pieces: readonly Product[]
  /** Optional call to action under the grid, e.g. "See the drop". */
  cta?: { label: string; href: string }
  id?: string
}

/** A titled grid of passport cards. */
export function DropPiecesSection({
  title,
  eyebrow,
  aside,
  pieces,
  cta,
  id = 'drop',
}: DropPiecesSectionProps) {
  return (
    <Section id={id} className="scroll-mt-8">
      <SectionHeader title={title} eyebrow={eyebrow} aside={aside} />
      <div className="mt-8">
        <ProductGrid products={pieces} />
      </div>
      {cta && (
        <a
          href={cta.href}
          className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-8' })}
        >
          {cta.label}
        </a>
      )}
    </Section>
  )
}
