import { withName } from '@/shared/lib/text'
import { useState } from 'react'
import { Link } from '@/shared/router'
import { useSession } from '@/features/account'
import { holdings, OfferDrawer, type Holding } from '@/features/my-vault'
import { paths } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { buttonStyles, Media, Section, TextButton, TextLink } from '@/shared/ui'
import { sampleThumb } from '../data/sell.data'

const head = 'pb-2 text-left text-[9px] font-medium tracking-[0.16em] text-muted uppercase'

function greeting(hour: number) {
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

/** Seller desk overview: what's listed, what needs a decision, what's coming in. */
export function SellerDeskPage() {
  const { user } = useSession()
  const [now] = useState(() => new Date())
  const [reviewing, setReviewing] = useState<Holding>()

  const listed = holdings.filter((holding) => holding.status === 'selling')
  const unlisted = holdings.filter((holding) => holding.status === 'in-vault')
  const withOffer = listed.find((holding) => holding.offer)

  const counters = [
    {
      value: String(listed.length),
      label: 'Listed',
      note:
        listed
          .map(
            (h) =>
              `${h.product.name.split(' ')[0]}, ${h.statusNote.split(' · ').at(-1)?.replace('in ', '')}`,
          )
          .join(' · ') || 'Nothing listed',
    },
    {
      value: withOffer ? '1' : '0',
      label: 'Offer waiting',
      note: withOffer ? `Decide by ${withOffer.offer?.openUntil.split(',')[0]}` : 'No offers yet',
    },
    { value: '0', label: 'In intake', note: 'Nothing on its way' },
    { value: 'TBD', label: 'Next payout', note: 'After a sale completes' },
  ]

  return (
    <Section spacing="sm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.16em] text-muted uppercase">
            {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="mt-2 font-serif text-5xl font-normal tracking-tight">
            {withName(greeting(now.getHours()), user?.firstName)}.
          </h1>
        </div>
        <Link to={paths.sellStep('piece')} className={buttonStyles({ className: 'h-10 px-5' })}>
          Send a piece in
        </Link>
      </div>

      <ul className="mt-6 grid grid-cols-2 rounded-[3px] border border-line md:grid-cols-4 md:divide-x md:divide-line">
        {counters.map((counter) => (
          <li key={counter.label} className="p-5">
            <p className="font-mono text-xl text-ink">{counter.value}</p>
            <p className="mt-2 text-xs text-ink">{counter.label}</p>
            <p className="mt-0.5 text-[10px] text-muted">{counter.note}</p>
          </li>
        ))}
      </ul>

      {withOffer?.offer && (
        <div className="mt-5 flex flex-wrap items-center gap-4 rounded-[2px] bg-sand/80 px-4 py-3">
          <Media asset={withOffer.product.image} className="size-10 shrink-0" />
          <p className="flex-1 text-[11px]">
            <span className="block text-xs text-ink">
              Needs you · an offer on {withOffer.product.name}
            </span>
            <span className="block text-muted">
              {formatPrice(withOffer.offer.amount)} from a vetted dealer. Listed at{' '}
              {formatPrice(withOffer.offer.listedAt)}. Open until {withOffer.offer.openUntil}.
            </span>
          </p>
          <button
            type="button"
            onClick={() => setReviewing(withOffer)}
            className={buttonStyles({ variant: 'outline', size: 'sm', className: 'h-9' })}
          >
            Review offer
          </button>
        </div>
      )}

      <div className="mt-6 overflow-x-auto">
        <table id="listings" className="w-full text-[11px]">
          <thead className="border-b border-ink/40">
            <tr>
              <th className={head}>Piece</th>
              <th className={head}>Status</th>
              <th className={head}>Drop</th>
              <th className={head}>Price</th>
              <th className={head}>Offers</th>
              <th className={head}>
                <span className="sr-only">Action</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {listed.map((holding) => (
              <tr key={holding.product.id}>
                <PieceCell holding={holding} />
                <td>Listed</td>
                <td>{holding.statusNote.split(' · ').at(-1)?.replace('in ', '')}</td>
                <td className="font-mono">
                  {formatPrice(holding.offer?.listedAt ?? holding.product.price)}
                </td>
                <td>{holding.offer ? 1 : 0}</td>
                <td className="text-right">
                  <TextButton onClick={() => setReviewing(holding)}>Review offer</TextButton>
                </td>
              </tr>
            ))}
            {unlisted.map((holding) => (
              <tr key={holding.product.id}>
                <PieceCell holding={holding} />
                <td>In Vault 1 · not listed</td>
                <td>—</td>
                <td>—</td>
                <td>—</td>
                <td className="text-right">
                  <TextLink to={paths.sellStep('piece')}>List it</TextLink>
                </td>
              </tr>
            ))}
            <tr>
              <td className="py-3">
                <div className="flex items-center gap-3">
                  <Media asset={sampleThumb} className="size-9 shrink-0" />
                  <span>
                    <span className="block font-serif text-base text-ink">New piece (draft)</span>
                    <span className="block font-mono text-[9px] text-muted">
                      Waiting for intake
                    </span>
                  </span>
                </div>
              </td>
              <td>Draft</td>
              <td>—</td>
              <td className="font-mono">Set later</td>
              <td>—</td>
              <td className="text-right">
                <TextLink to={paths.sellStep('piece')}>Finish draft</TextLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {reviewing && <OfferDrawer holding={reviewing} onClose={() => setReviewing(undefined)} />}
    </Section>
  )
}

function PieceCell({ holding }: { holding: Holding }) {
  const { product } = holding
  return (
    <td className="py-3">
      <div className="flex items-center gap-3">
        <Media asset={product.image} className="size-9 shrink-0" />
        <span>
          <span className="block font-serif text-base text-ink">{product.name}</span>
          <span className="block font-mono text-[9px] text-muted">
            Nº {product.passportNumber} · {product.designer} · {product.year}
          </span>
        </span>
      </div>
    </td>
  )
}
