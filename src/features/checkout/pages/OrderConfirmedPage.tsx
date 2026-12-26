import { useEffect } from 'react'
import { useBag } from '@/features/bag'
import { withName } from '@/shared/lib/text'
import { Link, useParams } from '@/shared/router'
import { formatAddress } from '@/features/account'
import { GradeSeal } from '@/features/catalog'
import { paths, routes } from '@/shared/config'
import { formatLongDate, formatTime } from '@/shared/lib/date'
import { formatPrice } from '@/shared/lib/formatPrice'
import { buttonStyles, DescriptionList, Eyebrow, Media, Pill } from '@/shared/ui'
import { OrderGate } from '../components/OrderGate'
import { OrderProgress } from '../components/OrderProgress'
import { RefundsBlock } from '../components/RefundsBlock'
import { nextStepsFor } from '../lib/nextSteps'
import { refundedListingIds } from '../lib/orderLabels'
import type { Order } from '../types'

/** "Thank you, Amara.": what was bought, what happens next to each piece, what was paid. */
export function OrderConfirmedPage() {
  const { orderId = '' } = useParams()
  return (
    <OrderGate orderId={orderId}>
      {(order, reload) => <OrderConfirmed order={order} reload={reload} />}
    </OrderGate>
  )
}

/** Placeholder orders and orders still being paid have no progress to show yet. */
const AFTER_PAYMENT = new Set<Order['status']>([
  'shipped',
  'delivered',
  'return_requested',
  'returned',
  'completed',
  'refunded',
])

function OrderConfirmed({ order, reload }: { order: Order; reload: () => void }) {
  const { items: inBag, remove } = useBag()
  // Paid pieces leave the bag, also after a payment method that redirected away and back.
  useEffect(() => {
    order.items
      .filter((item) => inBag.some((piece) => piece.id === item.id))
      .forEach((item) => remove(item.id))
  }, [order.items, inBag, remove])

  const placed = new Date(order.placedAt)
  const pieceWord = order.items.length === 1 ? 'Your piece is yours' : 'Both pieces are yours'
  const refunded = refundedListingIds(order)
  // E75: a seller's bag shows the seller's deadline as soon as it is paid.
  const showProgress =
    AFTER_PAYMENT.has(order.status) ||
    (order.timeline?.length ?? 0) > 2 ||
    (order.deliveryChoice === 'seller_ships' && order.status === 'paid')

  return (
    <div className="grid min-h-[calc(100vh-56px)] lg:grid-cols-2">
      <div className="px-6 py-10 md:px-10 lg:pr-16 lg:pl-[max(2.5rem,calc((100vw-1440px)/2+108px))]">
        <Eyebrow tone="muted">
          Order {order.number} · Paid {formatLongDate(placed)}, {formatTime(placed)}
        </Eyebrow>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-tight">
          {withName('Thank you', order.customer.firstName)}.
        </h1>
        <p className="mt-3 font-serif text-lg text-ink/80">
          {order.items.length > 2 ? 'Your pieces are yours' : pieceWord}. Here is what happens next,
          piece by piece. A copy is in {order.customer.email}.
        </p>

        {showProgress && <OrderProgress order={order} reload={reload} />}

        <ul className="mt-8 space-y-4">
          {order.items.map((item) => {
            const verified = item.keeper === 'samwab'
            return (
              <li
                key={item.id}
                className="flex gap-5 rounded-[3px] border border-line bg-white p-5"
              >
                <Media asset={item.image} className="aspect-[4/5] w-20 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[9px] tracking-[0.14em] text-muted uppercase">
                        {item.designer}
                      </p>
                      <h2 className="text-base font-medium text-ink">{item.name}</h2>
                      <p className="mt-1 flex items-center gap-1.5 font-mono text-[9px] text-muted">
                        Passport Nº {item.passportNumber}
                        <GradeSeal grade={item.grade} size="xs" />
                      </p>
                    </div>
                    {refunded.has(item.id) ? (
                      <Pill variant="pending">Refunded</Pill>
                    ) : (
                      <Pill variant={verified ? 'solid' : 'pending'} dot={verified}>
                        {verified ? 'Verified' : 'Verification pending'}
                      </Pill>
                    )}
                  </div>
                  <dl className="mt-3 divide-y divide-line border-t border-line text-[11px]">
                    {nextStepsFor(item, order).map((step, index) => (
                      <div key={step.when} className="grid grid-cols-[96px_1fr] gap-3 py-2">
                        <dt
                          className={
                            index === 0
                              ? 'font-mono text-[10px] text-gold'
                              : 'font-mono text-[10px] text-muted'
                          }
                        >
                          {step.when}
                        </dt>
                        <dd className="text-ink">{step.what}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={routes.myVault} className={buttonStyles({ className: 'h-11 px-8' })}>
            Follow them in My Vault
          </Link>
          <Link
            to={paths.receipt(order.id)}
            className={buttonStyles({ variant: 'outline', className: 'h-11 px-8' })}
          >
            Download receipt (PDF)
          </Link>
        </div>
      </div>

      <aside className="bg-sand px-6 py-10 md:px-10 lg:pr-[max(2.5rem,calc((100vw-1440px)/2+108px))] lg:pl-12">
        <Eyebrow tone="ink">What you paid</Eyebrow>
        <DescriptionList
          monoValues
          dividers={false}
          className="mt-3"
          items={[
            ...order.items.map((item) => ({ label: item.name, value: formatPrice(item.price) })),
            ...(order.totals.tax !== null
              ? [{ label: order.totals.taxLabel, value: formatPrice(order.totals.tax) }]
              : []),
            {
              label:
                order.deliveryChoice === 'seller_ships'
                  ? 'Delivery · sent by the seller'
                  : order.delivery.method === 'courier'
                    ? 'Delivery · your own courier'
                    : 'Collection at the vault',
              value: formatPrice(order.totals.delivery),
            },
          ]}
        />
        <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink/20 pt-3">
          <span className="text-xs text-ink">
            Paid today{order.paidWith ? ` · ${order.paidWith}` : ''}
          </span>
          <span className="font-mono text-2xl text-ink">{formatPrice(order.totals.dueNow)}</span>
        </div>

        <Eyebrow tone="muted" className="mt-8">
          {order.delivery.method === 'courier' ? 'Delivering to' : 'Collecting at'}
        </Eyebrow>
        <p className="mt-2 text-[11px] leading-relaxed text-ink">
          {order.customer.name}
          <br />
          {order.delivery.method === 'courier'
            ? formatAddress(order.delivery.address, ' · ')
            : `Vault 1, Illinois · ${order.delivery.slot.date}, ${order.delivery.slot.time}`}
          {order.delivery.method === 'courier' && (
            <>
              <br />
              {order.delivery.address.country}
            </>
          )}
        </p>

        <RefundsBlock order={order} />

        <p className="mt-6 border-t border-line pt-4 text-[11px] text-ink">
          Full refund if a check fails.
        </p>
        <p className="mt-2 text-[11px] text-muted">
          Questions about this order? Concierge on WhatsApp, quoting {order.number}.
        </p>
      </aside>
    </div>
  )
}
