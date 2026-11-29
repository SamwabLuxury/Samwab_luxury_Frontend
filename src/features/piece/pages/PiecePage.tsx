import { useParams } from 'react-router'
import { CustodyCard, gradeLabel, PassportCard, ProductRail } from '@/features/catalog'
import { useBag } from '@/features/bag'
import { destinations, useShipping } from '@/features/shipping'
import { findDropOf, formatDropLabel } from '@/features/drops'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { capitalise, spellCount } from '@/shared/lib/text'
import { Container, Section, TextButton, TextLink } from '@/shared/ui'
import { MarkMap } from '../components/MarkMap'
import { NumberedSection } from '../components/NumberedSection'
import { PieceGallery } from '../components/PieceGallery'
import { PieceSummary } from '../components/PieceSummary'
import { PricingCard } from '../components/PricingCard'
import { AbroadScene, SoldScene } from '../components/UnavailableScenes'
import { VerificationCard } from '../components/VerificationCard'
import { verificationSteps } from '../data/verification'
import { usePiece, type LoadedPiece } from '../model/usePiece'

export function PiecePage() {
  const { pieceId = '' } = useParams()
  const piece = usePiece(pieceId)
  const { destination } = useShipping()

  if (piece.status === 'not-found') throw new Response('Piece not found', { status: 404 })
  if (piece.status === 'loading') {
    return (
      <Container aria-busy="true" className="py-32 text-center text-xs text-muted">
        Opening the piece…
      </Container>
    )
  }
  if (piece.status === 'error') {
    return (
      <Container role="alert" className="py-32 text-center">
        <p className="font-serif text-2xl">This piece didn’t load.</p>
        <p className="mt-2 text-xs text-muted">
          {isApiError(piece.error) ? piece.error.message : 'Please try again.'}
        </p>
        <TextButton className="mt-4" onClick={piece.retry}>
          Try again
        </TextButton>
      </Container>
    )
  }

  const { product } = piece
  if (product.status === 'sold') return <SoldScene product={product} />
  // Partner-held pieces sit outside Nigeria and aren't shipped in, unless sold worldwide.
  if (destination === 'nigeria' && product.keeper === 'partner' && !product.worldwide) {
    return <AbroadScene product={product} country={destinations.nigeria.label} />
  }
  return <PieceView {...piece} />
}

function PieceView({ product, details, record, related }: LoadedPiece) {
  const bag = useBag()
  const drop = findDropOf(product.id)
  const verifiedOnArrival = product.keeper === 'partner'
  const hasMarks = details.marks.length > 0
  const hasPricing =
    details.pricing.comparables.length > 0 || details.pricing.adjustments.length > 0
  // Sections are numbered in the order shown, so a section without data leaves no gap.
  const shown = [hasMarks && 'marks', hasPricing && 'pricing', record && 'record'].filter(Boolean)
  const numeral = (section: string) => ['I', 'II', 'III'][shown.indexOf(section)] ?? ''

  return (
    <>
      {details.notice && (
        <p role="note" className="bg-espresso py-2 text-center text-[11px] text-cream/90">
          {details.notice}
        </p>
      )}

      <div className="border-b border-line">
        <Container className="flex h-11 items-center justify-between text-[10px] text-muted">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5">
              <li>
                <TextLink to={routes.shop} className="text-[10px] text-muted no-underline">
                  Shop
                </TextLink>
              </li>
              {drop && (
                <li>
                  / {formatDropLabel(drop)} · {drop.title}
                </li>
              )}
              <li aria-current="page" className="text-ink">
                / {product.name}
              </li>
            </ol>
          </nav>
          <div className="flex gap-5">
            <TextButton className="text-[10px]">Share</TextButton>
            <TextButton className="text-[10px]">Save</TextButton>
          </div>
        </Container>
      </div>

      <Section spacing="sm" containerClassName="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
        <PieceGallery name={product.name} shots={details.gallery} />
        <PieceSummary
          product={product}
          details={details}
          drop={drop}
          inBag={bag.items.some((item) => item.id === product.id)}
          onAddToBag={() => bag.add(product.id)}
        />
      </Section>

      {hasMarks && (
        <NumberedSection
          numeral={numeral('marks')}
          eyebrow="Condition"
          title={`${capitalise(spellCount(details.marks.length))} marks, each on the map`}
        >
          <MarkMap
            photo={details.marksPhoto}
            marks={details.marks}
            grade={gradeLabel(product.grade)}
          />
        </NumberedSection>
      )}

      {hasPricing && (
        <NumberedSection
          numeral={numeral('pricing')}
          eyebrow="Pricing"
          title={`How we arrived at ${formatPrice(product.price, product.currency)}`}
        >
          <PricingCard
            price={product.price}
            currency={product.currency}
            pricing={details.pricing}
          />
        </NumberedSection>
      )}

      {record && (
        <NumberedSection
          numeral={numeral('record')}
          eyebrow="Passport & custody"
          title={
            verifiedOnArrival
              ? 'Its record, and who checks it'
              : 'Its record, and every hand it passed through'
          }
        >
          <div className="mx-auto grid max-w-4xl items-start gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
            <PassportCard product={product} passport={record.passport} />
            {verifiedOnArrival ? (
              <VerificationCard steps={verificationSteps} />
            ) : (
              <CustodyCard
                passportNumber={product.passportNumber}
                custody={record.custody}
                fallbackImage={product.image}
                recordHref={paths.custodyRecord(product.id)}
              />
            )}
          </div>
        </NumberedSection>
      )}

      {related.length > 0 && (
        <Section className="border-t border-line">
          <ProductRail
            titleStyle="serif"
            title={drop ? `Other lots in ${formatDropLabel(drop)}` : 'More from the vault'}
            products={related}
            seeAll={{ to: routes.shop }}
          />
        </Section>
      )}
    </>
  )
}
