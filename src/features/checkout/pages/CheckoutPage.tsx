import { useId, useState, type FormEvent } from 'react'
import { Navigate, useLocation } from '@/shared/router'
import { formatAddress, useSession } from '@/features/account'
import { atAgreedPrices, useBag } from '@/features/bag'
import { useAcceptedOffers } from '@/features/offers'
import { paths, routes } from '@/shared/config'
import { formatShortDate, parseLocalDate } from '@/shared/lib/date'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Button, Field, RadioCard, SelectInput, TextInput, TextLink } from '@/shared/ui'
import { CheckoutStep } from '../components/CheckoutStep'
import { CollectionSlotPicker } from '../components/CollectionSlotPicker'
import { OrderSummaryPanel } from '../components/OrderSummaryPanel'
import { collectionPoint } from '../data/orders.mock'
import { computeTotals } from '../lib/totals'
import { useOrders } from '../model/useOrders'
import type { CollectionSlot, Delivery, DeliveryMethod, PaymentMethod } from '../types'
import { ApiCheckoutPage } from './ApiCheckoutPage'

const referralOptions = [
  'Instagram',
  'TikTok',
  'eBay',
  'Whatnot',
  'WhatsApp',
  'A friend',
  'Somewhere else',
].map((label) => ({ value: label.toLowerCase(), label }))

const paymentLabels: Record<PaymentMethod, string> = {
  card: 'Card',
  'apple-pay': 'Apple Pay',
  'google-pay': 'Google Pay',
}

/**
 * Checkout on the placeholder data: contact, delivery, payment, one optional question. Nothing is
 * charged; the order is recorded for this visit.
 */
function PlaceholderCheckoutPage() {
  const { user } = useSession()
  const bag = useBag()
  // F35: a piece bought at an accepted offer is shown at the agreed price.
  const agreed = atAgreedPrices(bag.items, useAcceptedOffers())
  const { placeOrder } = useOrders()
  const location = useLocation()
  const deliveryName = useId()
  const paymentName = useId()

  // The delivery choice made on the bag page carries over.
  const [method, setMethod] = useState<DeliveryMethod>(
    (location.state as { delivery?: DeliveryMethod } | null)?.delivery ?? 'courier',
  )
  const [slot, setSlot] = useState<CollectionSlot>({
    date: collectionPoint.readyFrom,
    time: collectionPoint.times[1] ?? collectionPoint.times[0],
  })
  const [payment, setPayment] = useState<PaymentMethod>('card')
  const [referral, setReferral] = useState('')
  /** Set once paid, so emptying the bag can't redirect away from the confirmation. */
  const [placedOrderId, setPlacedOrderId] = useState<string>()

  if (placedOrderId) return <Navigate to={paths.order(placedOrderId)} replace />
  if (!user) return <Navigate to={routes.signIn} replace state={{ from: routes.checkout }} />
  if (bag.count === 0) return <Navigate to={routes.bag} replace />

  const delivery: Delivery =
    method === 'courier' ? { method, address: user.address } : { method, slot }
  const totals = computeTotals(agreed.items, delivery)
  const payLabel =
    totals.tax === null
      ? `Pay ${formatPrice(totals.dueNow)} + tax`
      : `Pay ${formatPrice(totals.dueNow)}`

  function pay(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    const order = placeOrder({
      paidWith: payment === 'card' ? 'Visa' : paymentLabels[payment],
      customer: {
        name: user.name,
        firstName: user.firstName,
        email: user.email,
        address: user.address,
      },
      items: agreed.items,
      delivery,
    })
    setPlacedOrderId(order.id)
    bag.clear()
  }

  return (
    <form onSubmit={pay} className="grid min-h-[calc(100vh-56px)] lg:grid-cols-2">
      <div className="px-6 py-10 md:px-10 lg:pr-16 lg:pl-[max(2.5rem,calc((100vw-1440px)/2+108px))]">
        <h1 className="font-serif text-4xl font-normal tracking-tight">Checkout</h1>

        <div className="mt-6">
          <CheckoutStep number={1} title="Contact" change={{ to: routes.account }}>
            <p className="text-[11px] text-muted">
              {user.name} · {user.email}
            </p>
          </CheckoutStep>

          <CheckoutStep number={2} title="How would you like to receive it?" serif>
            <div className="space-y-2.5">
              <RadioCard
                name={deliveryName}
                value="collect"
                checked={method === 'collect'}
                onChange={() => setMethod('collect')}
                title="Collect from the vault"
                description={`${collectionPoint.name}, by appointment. We open the seal with you.`}
                aside="Free"
              />
              {method === 'collect' && (
                <CollectionSlotPicker
                  place={collectionPoint.name}
                  readyFrom={collectionPoint.readyFrom}
                  days={collectionPoint.days}
                  times={collectionPoint.times}
                  value={slot}
                  onChange={setSlot}
                />
              )}
              <RadioCard
                name={deliveryName}
                value="courier"
                checked={method === 'courier'}
                onChange={() => setMethod('courier')}
                title="Send your own courier"
                description="Any insured courier; hand-over filmed, seal number on the receipt."
                aside="Free"
              />
            </div>
            <p className="mt-4 flex items-baseline justify-between gap-4 text-[11px] text-ink">
              <span>
                {method === 'courier'
                  ? `Your courier delivers to: ${formatAddress(user.address)}`
                  : `Collect at: ${collectionPoint.name} · ${formatShortDate(parseLocalDate(slot.date))}, ${slot.time}`}
              </span>
              <TextLink to={routes.account}>Change</TextLink>
            </p>
          </CheckoutStep>

          <CheckoutStep number={3} title="Payment">
            <div className="divide-y divide-line rounded-[2px] border border-line bg-white/60">
              <RadioCard
                variant="row"
                name={paymentName}
                value="card"
                checked={payment === 'card'}
                onChange={() => setPayment('card')}
                title="Card"
              >
                <div className="grid grid-cols-[1fr_96px_96px] gap-2">
                  <Field label="Card number">
                    <TextInput
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 1234 1234 1234"
                      required
                    />
                  </Field>
                  <Field label="MM / YY">
                    <TextInput autoComplete="cc-exp" placeholder="MM / YY" required />
                  </Field>
                  <Field label="CVC">
                    <TextInput
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                      required
                    />
                  </Field>
                </div>
              </RadioCard>
              <RadioCard
                variant="row"
                name={paymentName}
                value="apple-pay"
                checked={payment === 'apple-pay'}
                onChange={() => setPayment('apple-pay')}
                title="Apple Pay"
              />
              <RadioCard
                variant="row"
                name={paymentName}
                value="google-pay"
                checked={payment === 'google-pay'}
                onChange={() => setPayment('google-pay')}
                title="Google Pay"
              />
            </div>
            <p className="mt-2 text-[10px] text-muted">
              Card payments by Stripe. No instalments: you pay for the pieces in full today.
            </p>
          </CheckoutStep>

          <CheckoutStep number={4} title="One question">
            <Field
              label="How did you hear about us? (optional)"
              hint="Optional. Instagram, TikTok, eBay, Whatnot, WhatsApp, a friend…"
            >
              <SelectInput
                options={referralOptions}
                placeholder="Choose one"
                value={referral}
                onChange={(event) => setReferral(event.target.value)}
              />
            </Field>
          </CheckoutStep>
        </div>
      </div>

      <aside className="bg-sand px-6 py-10 md:px-10 lg:pr-[max(2.5rem,calc((100vw-1440px)/2+108px))] lg:pl-12">
        <div className="lg:sticky lg:top-10">
          <OrderSummaryPanel
            items={agreed.items}
            totals={totals}
            listedAt={agreed.listedAt}
            deliveryLabel="Collection at the vault"
            action={
              <Button type="submit" className="h-11 w-full">
                {payLabel}
              </Button>
            }
          />
        </div>
      </aside>
    </form>
  )
}

/** Placeholder checkout by default; orders and Stripe payments when the app runs against the API. */
export const CheckoutPage =
  process.env.NEXT_PUBLIC_DATA_SOURCE === 'api' ? ApiCheckoutPage : PlaceholderCheckoutPage
