import { useId, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { formatAddress, useSession, type PostalAddress } from '@/features/account'
import { useBag } from '@/features/bag'
import { destinations, useShipping } from '@/features/shipping'
import { paths, routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { Button, Field, RadioCard, SelectInput, TextButton, TextInput } from '@/shared/ui'
import { AddressFields } from '../components/AddressFields'
import { CheckoutStep } from '../components/CheckoutStep'
import { OrderSummaryPanel } from '../components/OrderSummaryPanel'
import { isCompleteAddress, tidyAddress } from '../lib/address'
import { computeTotals } from '../lib/totals'
import { useOrders } from '../model/useOrders'
import type { Delivery, PaymentMethod } from '../types'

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

/** Checkout for signed-in members: contact, delivery, payment, one optional question. */
export function CheckoutPage() {
  const { user, setAddress } = useSession()
  const { destination } = useShipping()
  const bag = useBag()
  const { placeOrder } = useOrders()
  const deliveryName = useId()
  const paymentName = useId()

  const [payment, setPayment] = useState<PaymentMethod>('card')
  /** The address being typed; null while the saved one is used. */
  const [draft, setDraft] = useState<PostalAddress | null>(null)
  const [addressError, setAddressError] = useState(false)
  const [referral, setReferral] = useState('')
  /** Set once paid, so emptying the bag can't redirect away from the confirmation. */
  const [placedOrderId, setPlacedOrderId] = useState<string>()

  if (placedOrderId) return <Navigate to={paths.order(placedOrderId)} replace />
  if (!user) return <Navigate to={routes.signIn} replace state={{ from: routes.checkout }} />
  if (bag.count === 0) return <Navigate to={routes.bag} replace />

  const saved = tidyAddress(user.address)
  const hasSaved = isCompleteAddress(saved)
  // Members without an address start on the form, in the country they shop from.
  const editing =
    draft ??
    (hasSaved
      ? null
      : {
          ...saved,
          country: saved.country || (destination === 'nigeria' ? destinations.nigeria.label : ''),
        })
  const address = editing ? tidyAddress(editing) : saved
  const delivery: Delivery = { method: 'courier', address }
  const totals = computeTotals(bag.items, delivery)
  const payLabel = `Pay ${formatPrice(totals.dueNow)}`

  function pay(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    if (!isCompleteAddress(address)) {
      setAddressError(true)
      return
    }
    setAddress(address)
    const order = placeOrder({
      paidWith: payment === 'card' ? 'Visa' : paymentLabels[payment],
      customer: {
        name: user.name,
        firstName: user.firstName,
        email: user.email,
        address,
      },
      items: bag.items,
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
          <CheckoutStep number={1} title="Contact">
            <p className="text-[11px] text-muted">
              {user.name} · {user.email}
            </p>
          </CheckoutStep>

          <CheckoutStep number={2} title="How would you like to receive it?" serif>
            <div className="space-y-2.5">
              <RadioCard
                name={deliveryName}
                value="courier"
                checked
                onChange={() => undefined}
                title="Send your own courier"
                description="Any insured courier; hand-over filmed, seal number on the receipt."
                aside="Free"
              />
            </div>
            <p className="mt-3 text-[11px] text-muted">
              Your courier collects in Illinois, USA. We message you the pickup address once your
              order is ready.
            </p>
            {editing ? (
              <>
                <AddressFields
                  value={editing}
                  onChange={(next) => {
                    setDraft(next)
                    setAddressError(false)
                  }}
                />
                {addressError && (
                  <p role="alert" className="mt-2 text-[11px] text-danger">
                    Please add the address your courier delivers to.
                  </p>
                )}
                {hasSaved && (
                  <TextButton className="mt-3" onClick={() => setDraft(null)}>
                    Use my saved address
                  </TextButton>
                )}
              </>
            ) : (
              <p className="mt-4 flex items-baseline justify-between gap-4 text-[11px] text-ink">
                <span>
                  Your courier delivers to: {formatAddress(address)}, {address.country}
                </span>
                <TextButton aria-label="Change delivery address" onClick={() => setDraft(saved)}>
                  Change
                </TextButton>
              </p>
            )}
          </CheckoutStep>

          <CheckoutStep number={3} title="Payment">
            {/* Remove once payments are connected. */}
            <p role="note" className="mb-3 border border-gold bg-sand/70 p-3 text-[11px] text-ink">
              Preview: payments aren’t connected yet. Please don’t enter a real card. Nothing is
              charged and no order is sent.
            </p>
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
            items={bag.items}
            totals={totals}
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
