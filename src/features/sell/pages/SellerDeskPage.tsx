import { useState } from 'react'
import { useSession } from '@/features/account'
import { BagsInProgress } from '@/features/sell-flow'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { withName } from '@/shared/lib/text'
import { Link } from '@/shared/router'
import { buttonStyles, Media, Section, TextLink } from '@/shared/ui'
import type { DeskListing, DeskListingStatus } from '../api/deskApi'
import { useDeskListings, useDeskSummary, useDeskVaultPieces } from '../model/useDesk'
import { useSales } from '../model/useSales'

const head = 'pb-2 text-left text-[9px] font-medium tracking-[0.16em] text-muted uppercase'

const STATUS: Record<DeskListingStatus, string> = {
  live: 'On sale',
  matched: 'On sale · a buyer is paying',
  sold: 'Sold',
  withdrawn: 'Taken down',
  expired: 'Ended',
}

function greeting(hour: number) {
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

function day(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Seller desk overview (F32, backend E65): her listings on real data, what needs her answer, and
 * her bags still in the sell flow. "Answer the offer" opens the offer's page (F33).
 */
export function SellerDeskPage() {
  const { user } = useSession()
  const [now] = useState(() => new Date())
  const listings = useDeskListings()
  const summary = useDeskSummary()
  const mine = listings.data ?? []
  const kept = useDeskVaultPieces().data ?? []
  // F40: a sold bag she sends herself comes first: it has a deadline.
  const toSend = (useSales().data ?? [])
    .filter((sale) => sale.state === 'to_send')
    .sort((a, b) => (a.shipBy ?? '').localeCompare(b.shipBy ?? ''))

  const onSale = mine.filter((each) => each.status === 'live' || each.status === 'matched')
  const waiting = mine
    .filter((each) => each.bestOffer)
    .sort((a, b) => a.bestOffer!.expiresAt.localeCompare(b.bestOffer!.expiresAt))
  const [soonest] = waiting
  const sold = summary.data?.sold ?? mine.filter((each) => each.status === 'sold').length
  const offers = summary.data?.openOffers ?? waiting.reduce((sum, e) => sum + e.openOffers, 0)

  const counters = [
    {
      value: String(summary.data?.live ?? onSale.length),
      label: 'On sale',
      note:
        onSale
          .slice(0, 2)
          .map((each) => each.title)
          .join(' · ') || 'Nothing on sale yet',
    },
    {
      value: String(offers),
      label: offers === 1 ? 'Offer waiting' : 'Offers waiting',
      note: soonest?.bestOffer ? `Answer by ${day(soonest.bestOffer.expiresAt)}` : 'No offers yet',
    },
    {
      value: String(sold),
      label: 'Sold',
      note: sold > 0 ? 'Paid after the buyer’s return window' : 'Nothing sold yet',
    },
    { value: '—', label: 'Next payout', note: 'After a sale completes' },
  ]

  return (
    <Section spacing="sm">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] tracking-[0.16em] text-muted uppercase">
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="mt-2 font-serif text-5xl font-normal tracking-tight">
            {withName(greeting(now.getHours()), user?.firstName)}.
          </h1>
        </div>
        <Link to={routes.sellNew} className={buttonStyles({ className: 'h-10 px-5' })}>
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

      <div id="to-send">
        {toSend.map((sale) => (
          <div
            key={sale.id}
            className="mt-5 flex flex-wrap items-center gap-4 rounded-[2px] border border-ink/70 bg-white px-4 py-3"
          >
            {sale.photoUrl && (
              <img src={sale.photoUrl} alt="" className="size-10 shrink-0 object-cover" />
            )}
            <p className="flex-1 text-[11px]">
              <span className="block text-xs text-ink">
                Needs you · send {sale.title}
                {sale.shipBy ? ` by ${day(sale.shipBy)}` : ''}
              </span>
              <span className="block text-muted">
                Sold. You receive {formatPrice(sale.youReceive)}. If it isn’t sent in time, the
                buyer is refunded.
              </span>
            </p>
            <Link
              to={paths.sellSale(sale.id)}
              className={buttonStyles({ className: 'h-9 px-4 text-[11px]' })}
            >
              Ship it
            </Link>
          </div>
        ))}
      </div>

      <div id="offers">
        {waiting.map((each) => (
          <div
            key={each.id}
            className="mt-5 flex flex-wrap items-center gap-4 rounded-[2px] bg-sand/80 px-4 py-3"
          >
            {each.image && <Media asset={each.image} className="size-10 shrink-0" />}
            <p className="flex-1 text-[11px]">
              <span className="block text-xs text-ink">
                Needs you · {each.openOffers === 1 ? 'an offer' : `${each.openOffers} offers`} on{' '}
                {each.title}
              </span>
              <span className="block text-muted">
                {each.openOffers === 1 ? '' : 'Best '}
                {formatPrice(each.bestOffer!.amount)} from a buyer. Listed at{' '}
                {formatPrice(each.price)}. Open until {day(each.bestOffer!.expiresAt)}.
              </span>
            </p>
            <Link
              to={paths.conversation(each.bestOffer!.conversationId)}
              className={buttonStyles({ className: 'h-9 px-4 text-[11px]' })}
            >
              Answer the offer
            </Link>
          </div>
        ))}
      </div>

      {/* F43: her bags being checked or waiting for review come before the listings, so a new
          seller sees where her bag is (the ML engineer couldn't find it at the bottom, 27 Dec). */}
      <BagsInProgress />

      <div className="relative mt-6 overflow-x-auto">
        <table
          id="listings"
          className="w-full min-w-[640px] text-[11px]"
          aria-label="Your listings"
        >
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
            {mine.map((each) => (
              <tr key={each.id}>
                <PieceCell listing={each} />
                <td>
                  {STATUS[each.status]}
                  {each.authenticated && (
                    <span className="block text-[10px] text-muted">Authenticated</span>
                  )}
                </td>
                <td>
                  {each.dropNumber ? `Drop ${String(each.dropNumber).padStart(2, '0')}` : '—'}
                </td>
                <td className="font-mono">{formatPrice(each.price)}</td>
                <td>{each.takesOffers ? each.openOffers : 'Off'}</td>
                <td className="text-right">
                  {(each.status === 'live' || each.status === 'matched') && (
                    <TextLink
                      to={paths.piece(each.id)}
                      aria-label={`See ${each.title} as buyers do`}
                    >
                      See it
                    </TextLink>
                  )}
                </td>
              </tr>
            ))}
            {/* F41: her pieces kept in the vault and not for sale (Figma 17 "In Vault 1 · not listed"). */}
            {kept.map((each) => (
              <tr key={`vault-${each.id}`}>
                <PieceCell listing={each} />
                <td>
                  {vaultName(each.where)} · not listed
                  <span className="block text-[10px] text-muted">{each.where}</span>
                </td>
                <td>—</td>
                <td>—</td>
                <td>—</td>
                <td className="text-right">
                  <TextLink to={routes.concierge} aria-label={`Ask us about selling ${each.title}`}>
                    Ask about selling it
                  </TextLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {listings.data && mine.length === 0 && kept.length === 0 && (
          <p className="border-b border-line py-6 text-[13px] text-muted">
            Nothing listed yet. Bags you list appear here, with their offers.
          </p>
        )}
        {listings.status === 'error' && (
          <p role="alert" className="border-b border-line py-6 text-[13px] text-ink">
            We couldn’t load your listings. Refresh the page to try again.
          </p>
        )}
      </div>
    </Section>
  )
}

/** "Vault 1" from "Vault 1 · shelf 14-B". */
function vaultName(where: string) {
  return where.split(' · ')[0] ?? where
}

function PieceCell({
  listing,
}: {
  listing: Pick<DeskListing, 'image' | 'title' | 'passportNumber' | 'brand'>
}) {
  return (
    <td className="py-3">
      <div className="flex items-center gap-3">
        {listing.image ? (
          <Media asset={listing.image} className="size-9 shrink-0" />
        ) : (
          <span aria-hidden className="size-9 shrink-0 bg-sand" />
        )}
        <span>
          <span className="block font-serif text-base text-ink">{listing.title}</span>
          <span className="block font-mono text-[9px] text-muted">
            {[listing.passportNumber && `Nº ${listing.passportNumber}`, listing.brand]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </span>
      </div>
    </td>
  )
}
