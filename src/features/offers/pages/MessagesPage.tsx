import { fromMoney, isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Link } from '@/shared/router'
import { buttonStyles, Eyebrow, Section } from '@/shared/ui'
import type { ConversationDto } from '../api/offersApi'
import { describeConversation } from '../lib/describe'
import { useMyConversations } from '../model/useConversation'

/**
 * F35: every offer she's in, as buyer and as seller, newest first (one request, E44). Each row
 * opens the offer page. The ones waiting for her come first.
 */
export function MessagesPage() {
  const query = useMyConversations()
  const all = query.data

  return (
    <Section spacing="sm">
      <Eyebrow>Offers and messages</Eyebrow>
      <h1 className="mt-3 font-serif text-4xl leading-tight text-ink md:text-5xl">Your offers</h1>

      {!all ? (
        <p role="status" className="mt-8 text-sm text-muted">
          {query.status === 'error'
            ? isApiError(query.error, 'network_error')
              ? 'You seem to be offline. Refresh to try again.'
              : 'We couldn’t load your offers. Refresh to try again.'
            : 'Loading…'}
        </p>
      ) : all.length === 0 ? (
        <div className="mt-8 max-w-md border-y border-line py-10">
          <p className="font-serif text-2xl text-ink">No offers yet.</p>
          <p className="mt-2 text-[13px] text-muted">
            When you make an offer on a piece, or a buyer makes one on yours, it shows here with its
            messages.
          </p>
          <Link to={routes.shop} className={buttonStyles({ size: 'sm', className: 'mt-6' })}>
            Browse the vault
          </Link>
        </div>
      ) : (
        <Rows conversations={all} />
      )}
    </Section>
  )
}

function Rows({ conversations }: { conversations: readonly ConversationDto[] }) {
  const described = conversations.map((conversation) => ({
    conversation,
    ...describeConversation(conversation),
  }))
  // Waiting for her first; otherwise newest first, as the server sends them.
  const ordered = [
    ...described.filter((each) => each.needsYou),
    ...described.filter((each) => !each.needsYou),
  ]
  const waiting = ordered.filter((each) => each.needsYou).length

  return (
    <>
      <p className="mt-3 text-[13px] text-muted">
        {waiting === 0
          ? 'Nothing waits for you.'
          : waiting === 1
            ? 'One offer waits for you.'
            : `${waiting} offers wait for you.`}
      </p>
      <ul
        aria-label="Your offers"
        className="mt-8 max-w-3xl divide-y divide-line border-y border-line"
      >
        {ordered.map(({ conversation, status, needsYou }) => {
          const offer = conversation.latest_offer
          const amount = conversation.reservation?.amount ?? offer?.amount
          const seller = conversation.role === 'seller'
          return (
            <li key={conversation.id}>
              <Link
                to={paths.conversation(conversation.id)}
                className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink md:grid-cols-[3.5rem_minmax(0,1fr)_8rem_minmax(0,16rem)] md:items-center"
              >
                {conversation.listing.photo_url ? (
                  <img
                    src={conversation.listing.photo_url}
                    alt=""
                    className="row-span-2 aspect-square w-full bg-sand object-cover md:row-span-1"
                  />
                ) : (
                  <span className="row-span-2 aspect-square w-full bg-sand md:row-span-1" />
                )}
                <span className="min-w-0">
                  <span className="block truncate font-serif text-lg text-ink group-hover:underline group-hover:underline-offset-4">
                    {conversation.listing.title}
                  </span>
                  <span className="block text-[11px] text-muted">
                    {seller ? 'An offer on your bag' : 'Your offer'} · listed at{' '}
                    {formatPrice(fromMoney(conversation.listing.ask))}
                  </span>
                </span>
                <span className="text-right font-mono text-[14px] text-ink md:text-left">
                  {amount ? formatPrice(fromMoney(amount)) : '—'}
                </span>
                <span
                  className={cn(
                    'col-span-2 col-start-2 text-[12px] md:col-span-1 md:col-start-auto',
                    needsYou ? 'text-ink' : 'text-muted',
                  )}
                >
                  {needsYou && (
                    <span className="mr-2 inline-block size-1.5 translate-y-[-1px] rounded-full bg-gold align-middle" />
                  )}
                  {needsYou && <span className="sr-only">Needs you. </span>}
                  {status}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </>
  )
}
