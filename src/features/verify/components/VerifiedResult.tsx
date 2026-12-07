import { Link } from '@/shared/router'
import {
  pieceTitle,
  ProductCard,
  type PieceRecord,
  type Product,
  type ProofKind,
} from '@/features/catalog'
import { findDropOf, formatDropLabel, formatDropTime } from '@/features/drops'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import {
  buttonStyles,
  Eyebrow,
  Media,
  Pill,
  Section,
  TextButton,
  TextLink,
  type MediaAsset,
} from '@/shared/ui'

const proofLabel: Record<ProofKind, string> = {
  film: 'Filmed',
  photos: 'Photos',
  signature: 'Signed',
  certificate: 'Certificate',
}

const confirms = [
  'A piece with this passport is in our records',
  'Who checked it, and how it was graded',
  'Every hand it has passed through, with proof',
]
const cannotConfirm = [
  'That the piece in front of you is this piece',
  'Anything about a piece sold outside samwabluxury.com',
  'Pieces carrying a copied or moved tag',
]

interface VerifiedResultProps {
  product: Product
  /** The passport and its custody. */
  record: PieceRecord
  /** The piece as it's for sale now, with its price; null when it isn't for sale. */
  forSale: Product | null
  /** The passport's photographs; without them the piece's own photo stands in. */
  photos?: readonly { asset: MediaAsset; caption: string }[] | undefined
  onMismatch: () => void
}

/** A live passport: the piece, its checks, its custody, where it's listed, and the limits of a check. */
export function VerifiedResult({
  product,
  record,
  forSale,
  photos,
  onMismatch,
}: VerifiedResultProps) {
  const { passport, custody } = record
  const drop = forSale ? findDropOf(forSale.id) : undefined
  const currentId = custody.events.at(-1)?.id
  const framings = ['', 'object-top', 'object-bottom']
  const shots = photos?.length
    ? photos.slice(0, 3)
    : ['Vault 1 intake photograph', 'The stamp, close up', 'The base and corners'].map(
        (caption) => ({ asset: product.image, caption }),
      )

  return (
    <>
      <Section spacing="lg">
        <div className="text-center">
          <Pill variant="solid" dot>
            Verified
          </Pill>
          <p className="mt-2 font-mono text-[10px] text-gold">
            Passport Nº {product.passportNumber}
          </p>
          <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight">
            {pieceTitle(product)}
          </h2>
          <p className="mt-1 text-[11px] text-muted">{passport.description}</p>
        </div>

        <ul className="mt-8 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          {shots.map(({ asset, caption }, index) => (
            <li key={`${caption}-${index}`}>
              <Media
                asset={asset}
                className="h-56 md:h-72"
                imageClassName={photos?.length ? undefined : framings[index]}
              />
              <p className="mt-1.5 text-[10px] text-muted">{caption}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid grid-cols-2 border-y border-line md:grid-cols-4 md:divide-x md:divide-line">
          {[
            {
              label: 'Checked by',
              value: passport.checkedBy.split(' · ')[0],
              note: passport.checkedBy,
            },
            { label: 'Grade', value: product.grade, note: passport.condition },
            {
              label: 'Custody',
              value: product.custody || passport.custody,
              note: passport.custody,
            },
            { label: 'Passport', value: 'Open', note: 'Live on samwabluxury.com' },
          ].map((fact) => (
            <div key={fact.label} className="px-4 py-4 first:pl-0">
              <dt className="text-[10px] text-muted">{fact.label}</dt>
              <dd className="mt-1 font-serif text-xl text-ink">{fact.value}</dd>
              {fact.note !== fact.value && <dd className="text-[10px] text-muted">{fact.note}</dd>}
            </div>
          ))}
        </dl>
        <div className="mt-4 text-center">
          <TextButton onClick={onMismatch}>It doesn’t match what I’m holding</TextButton>
        </div>
      </Section>

      <Section tone="sand" containerClassName="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Eyebrow>Custody</Eyebrow>
          <h3 className="mt-2 font-serif text-3xl leading-tight">
            {custody.events.length
              ? 'From its owner to our shelf, without a gap.'
              : 'Its custody record starts here.'}
          </h3>
          <p className="mt-3 text-[11px] text-ink/80">
            Every hand-over is tied to the passport, and happens on film or with a signature. The
            record shows each one, with its proof.
          </p>
          <dl
            className={cn(
              'mt-5 grid grid-cols-3 divide-x divide-line border-y border-line',
              custody.events.length === 0 && 'hidden',
            )}
          >
            {[
              [custody.seals, 'seal'],
              [custody.events.length, 'hand-overs'],
              [custody.gaps, 'gaps'],
            ].map(([value, label]) => (
              <div key={String(label)} className="px-3 py-3 first:pl-0">
                <dt className="sr-only">{label}</dt>
                <dd className="font-serif text-2xl">{value}</dd>
                <dd aria-hidden className="text-[9px] text-muted">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
          <TextLink to={paths.custodyRecord(product.passportCode ?? product.id)} className="mt-4">
            See every hand-over
          </TextLink>
        </div>
        {custody.events.length === 0 && (
          <p className="self-center border-y border-line py-10 text-center text-[11px] text-muted">
            No hand-overs recorded yet. Each one appears here, with its proof, as the piece moves.
          </p>
        )}
        <ol className="divide-y divide-line border-y border-line empty:hidden">
          {custody.events.map((event) => (
            <li
              key={event.id}
              className={cn(
                'grid grid-cols-[56px_1fr_auto_40px] items-center gap-3 py-3 text-[11px]',
                event.id === currentId && 'bg-white px-3',
              )}
            >
              <span className="font-mono text-[9px] text-muted">{event.day.split(' · ')[0]}</span>
              <span>
                <span className="block font-serif text-base text-ink">
                  {event.title.replace(/\.$/, '')}
                </span>
                <span className="block text-[10px] text-muted">{event.note}</span>
              </span>
              <Pill>{proofLabel[event.proof]}</Pill>
              <Media asset={event.image ?? product.image} className="aspect-square w-10" />
            </li>
          ))}
        </ol>
      </Section>

      {forSale && (
        <Section containerClassName="grid items-center gap-10 md:grid-cols-[1fr_260px]">
          <div>
            <Eyebrow>{drop ? 'Available' : 'In the vault'}</Eyebrow>
            <h3 className="mt-2 font-serif text-4xl font-normal tracking-tight">
              {drop
                ? `This piece is in ${formatDropLabel(drop)}.`
                : 'This piece is for sale in the vault.'}
            </h3>
            <p className="mt-2 max-w-lg text-[11px] text-muted">
              {drop
                ? `${drop.title}, presented live ${formatDropTime(new Date(drop.opensAt))}. A record with this passport, which moves to its next owner on delivery.`
                : 'It moves to its next owner, record and all, on delivery.'}
            </p>
            <Link
              to={drop ? routes.shop : paths.piece(forSale.id)}
              className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-5' })}
            >
              {drop ? 'See the whole drop' : 'See the piece'}
            </Link>
          </div>
          <ProductCard product={forSale} />
        </Section>
      )}

      <Section
        className="border-t border-line"
        containerClassName="grid gap-8 md:grid-cols-2 md:divide-x md:divide-line"
      >
        <div>
          <h3 className="font-serif text-2xl">This check confirms</h3>
          <ul className="mt-3 space-y-1.5 text-[11px] text-ink">
            {confirms.map((item) => (
              <li key={item}>✓ {item}</li>
            ))}
          </ul>
        </div>
        <div className="md:pl-8">
          <h3 className="font-serif text-2xl">It can’t confirm</h3>
          <ul className="mt-3 space-y-1.5 text-[11px] text-muted">
            {cannotConfirm.map((item) => (
              <li key={item}>– {item}</li>
            ))}
          </ul>
          <Link
            to={routes.concierge}
            className={buttonStyles({ variant: 'outline', size: 'sm', className: 'mt-4' })}
          >
            Report a concern
          </Link>
        </div>
      </Section>
    </>
  )
}
