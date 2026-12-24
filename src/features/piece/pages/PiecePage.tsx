import { useState, type ReactNode } from 'react'
import { notFound, useLocation, useNavigate, useParams } from '@/shared/router'
import { canBuyOnline, CustodyCard, PassportCard, ProductRail } from '@/features/catalog'
import { accountLink, useSession } from '@/features/account'
import { useBag } from '@/features/bag'
import { findDropOf, formatDropLabel } from '@/features/drops'
import { OfferSheet, offerOutcome, useMyOfferOn, type ConversationDto } from '@/features/offers'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { capitalise, padNumber, spellCount } from '@/shared/lib/text'
import { useInBrowser } from '@/shared/lib/useInBrowser'
import {
  ArrowRightIcon,
  Container,
  HeartIcon,
  Section,
  ShareIcon,
  TextButton,
  TextLink,
} from '@/shared/ui'
import { MarkMap } from '../components/MarkMap'
import { NumberedSection } from '../components/NumberedSection'
import { PieceGallery } from '../components/PieceGallery'
import { DescriptionSheet, SizeGuideSheet } from '../components/PieceSheets'
import { MyOfferBox } from '../components/MyOfferBox'
import { BuyBar, PieceSummary } from '../components/PieceSummary'
import { PricingCard } from '../components/PricingCard'
import { houseAndName } from '../lib/pieceName'
import { SoldScene } from '../components/UnavailableScenes'
import { VerificationCard } from '../components/VerificationCard'
import { verificationSteps } from '../data/verification'
import { useHold } from '../model/useHold'
import { usePiece, type LoadedPiece } from '../model/usePiece'

export function PiecePage() {
  const { pieceId = '' } = useParams()
  const piece = usePiece(pieceId)

  if (piece.status === 'not-found') notFound()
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
  return <PieceView {...piece} />
}

function PieceView({ product, details, record, related }: LoadedPiece) {
  const bag = useBag()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useSession()
  // F34: her own offer on it (E67), the offer panel, and another buyer's checkout hold (E68).
  const myOffer = useMyOfferOn(product.id)
  const [offerChange, setOfferChange] = useState<ConversationDto | null | undefined>(undefined)
  const conversation = offerChange !== undefined ? offerChange : (myOffer.data ?? null)
  const outcome = offerOutcome(conversation, product.status === 'sold')
  const [offerPanel, setOfferPanel] = useState<false | 'open' | 'again'>(false)
  const { heldUntil } = useHold(product)
  // The bag lives on this device: the server renders the page as if it were empty.
  const inBrowser = useInBrowser()
  const inBag = inBrowser && bag.items.some((item) => item.id === product.id)
  const saved = inBrowser && bag.saved.some((item) => item.id === product.id)
  const [sheet, setSheet] = useState<'description' | 'size' | null>(null)
  const [shared, setShared] = useState(false)
  // F36: the drop the API names (E69), with when it opens (E70); else a sample drop.
  const sample = findDropOf(product.id)
  const drop = details.drop
    ? {
        number: details.drop.number,
        title: details.drop.name,
        opensAt: details.drop.opensAt ?? sample?.opensAt,
      }
    : sample
      ? { number: sample.number, title: sample.title, opensAt: sample.opensAt }
      : undefined
  const verifiedOnArrival = product.keeper === 'partner'
  const hasMarks = details.marks.length > 0
  const hasPricing =
    details.pricing.comparables.length > 0 || details.pricing.adjustments.length > 0
  // Sections are numbered in the order shown, so a section without data leaves no gap.
  const shown = [hasMarks && 'marks', hasPricing && 'pricing', record && 'record'].filter(Boolean)
  const numeral = (section: string) => ['I', 'II', 'III'][shown.indexOf(section)] ?? ''
  const shortName = product.name.split(',')[0] ?? product.name
  const lotLabel = details.lot ? `Lot ${padNumber(details.lot.number)}` : null
  const eyebrow = [lotLabel, houseAndName(product.designer, product.name)]
    .filter(Boolean)
    .join(' · ')
  const passportHref = paths.custodyRecord(product.passportCode ?? product.id)

  function buyNow() {
    if (!canBuyOnline(product)) return
    if (!inBag) bag.add(product)
    navigate(routes.checkout)
  }
  function openOffer(mode: 'open' | 'again' = 'open') {
    if (!user) {
      const link = accountLink(`${location.pathname}${location.search}`, 'sign-in')
      navigate(link.to)
      return
    }
    setOfferPanel(mode)
  }
  // A new offer is offered only when none is waiting or accepted (one open offer at a time).
  const canOffer =
    details.offers && !details.offers.reserved && outcome !== 'open' && outcome !== 'accepted'
      ? () => openOffer(outcome === 'none' ? 'open' : 'again')
      : undefined
  function save() {
    if (saved) return
    bag.add(product)
    bag.saveForLater(product.id)
  }
  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: product.name, url })
      else {
        await navigator.clipboard.writeText(url)
        setShared(true)
      }
    } catch {
      // She closed the share sheet: nothing to do.
    }
  }

  return (
    <div className="pb-24 md:pb-0">
      {details.notice && (
        <p
          role="note"
          className="bg-espresso px-4 py-2 text-center text-[13px] text-cream/90 md:text-[11px]"
        >
          {details.notice}
        </p>
      )}

      <div className="hidden border-b border-line md:block">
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
            {details.drop?.previous && details.drop.next && (
              <nav aria-label="Other lots" className="flex gap-4 border-r border-line pr-5">
                <TextLink
                  to={paths.piece(details.drop.previous)}
                  className="text-[10px] no-underline"
                >
                  ‹ Previous lot
                </TextLink>
                <TextLink to={paths.piece(details.drop.next)} className="text-[10px] no-underline">
                  Next lot ›
                </TextLink>
              </nav>
            )}
            <TextButton className="text-[10px]" onClick={() => void share()}>
              {shared ? 'Link copied' : 'Share'}
            </TextButton>
            <TextButton className="text-[10px]" aria-pressed={saved} onClick={save}>
              {saved ? 'Saved' : 'Save'}
            </TextButton>
          </div>
        </Container>
      </div>

      <Section
        spacing="sm"
        className="max-md:pt-0"
        containerClassName="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14 max-md:gap-0"
      >
        <PieceGallery
          title={[lotLabel, shortName].filter(Boolean).join(' · ')}
          name={product.name}
          shots={details.gallery}
          actions={
            <>
              <RoundButton label="Back" onClick={() => navigate(routes.shop)}>
                <ArrowRightIcon className="size-4 rotate-180" />
              </RoundButton>
              <span className="flex gap-2">
                <RoundButton label={saved ? 'Saved' : 'Save'} pressed={saved} onClick={save}>
                  <HeartIcon className={cn('size-4', saved && 'fill-current')} />
                </RoundButton>
                <RoundButton label={shared ? 'Link copied' : 'Share'} onClick={() => void share()}>
                  <ShareIcon className="size-4" />
                </RoundButton>
              </span>
            </>
          }
        />
        {/* Phones: the details rise over the photo like a sheet (Figma 03 · mobile). */}
        <div className="relative -mx-4 -mt-6 rounded-t-[20px] bg-cream px-4 pt-3 md:m-0 md:rounded-none md:p-0">
          <span
            aria-hidden
            className="mx-auto mb-5 block h-1 w-9 rounded-full bg-ink/25 md:hidden"
          />
          <PieceSummary
            product={product}
            details={details}
            drop={drop}
            inBag={inBag}
            onAddToBag={() => bag.add(product)}
            onOffer={canOffer}
            heldUntil={heldUntil}
            offerBox={
              conversation && (
                <MyOfferBox
                  conversation={conversation}
                  outcome={outcome}
                  onOpen={() =>
                    outcome === 'accepted'
                      ? buyNow()
                      : openOffer(outcome === 'declined' || outcome === 'closed' ? 'again' : 'open')
                  }
                />
              )
            }
            onDescription={() => setSheet('description')}
            onSizeGuide={details.size ? () => setSheet('size') : undefined}
          />
        </div>
      </Section>

      {hasMarks && (
        <NumberedSection
          numeral={numeral('marks')}
          eyebrow="Condition"
          title={`${capitalise(spellCount(details.marks.length))} marks, each on the map`}
        >
          <MarkMap photo={details.marksPhoto} marks={details.marks} grade={product.grade} />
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
                recordHref={passportHref}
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

      {product.status !== 'sold' && canBuyOnline(product) && (
        <BuyBar
          price={product.price}
          currency={product.currency}
          inBag={inBag}
          onBuy={buyNow}
          onOffer={canOffer}
          heldUntil={heldUntil}
        />
      )}
      {sheet === 'description' && (
        <DescriptionSheet
          eyebrow={eyebrow}
          onClose={() => setSheet(null)}
          description={details.description}
          specs={details.specs}
          passportNumber={product.passportNumber}
          {...(drop && lotLabel ? { lot: `${formatDropLabel(drop)} · ${lotLabel}` } : {})}
          passportHref={passportHref}
          {...(details.size ? { onSizeGuide: () => setSheet('size') } : {})}
        />
      )}
      {offerPanel && details.offers && (
        <OfferSheet
          product={product}
          minimum={details.offers.minimum}
          conversation={conversation}
          startOver={offerPanel === 'again'}
          onClose={() => setOfferPanel(false)}
          onChange={setOfferChange}
          onBuy={() => {
            setOfferPanel(false)
            buyNow()
          }}
          onPay={() => {
            setOfferPanel(false)
            buyNow()
          }}
        />
      )}
      {sheet === 'size' && details.size && (
        <SizeGuideSheet eyebrow={eyebrow} size={details.size} onClose={() => setSheet(null)} />
      )}
    </div>
  )
}

function RoundButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string
  onClick: () => void
  pressed?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      {...(pressed !== undefined ? { 'aria-pressed': pressed } : {})}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm"
    >
      {children}
    </button>
  )
}
