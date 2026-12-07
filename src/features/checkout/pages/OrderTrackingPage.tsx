import { type FormEvent } from 'react'
import { Link, useSearchParams } from '@/shared/router'
import { routes } from '@/shared/config'
import { parseLocalDate } from '@/shared/lib/date'
import { formatPrice } from '@/shared/lib/formatPrice'
import { maskEmail, spellCount } from '@/shared/lib/text'
import {
  buttonStyles,
  Card,
  DescriptionList,
  Eyebrow,
  Field,
  Section,
  StatusCard,
  TextInput,
  TextLink,
} from '@/shared/ui'
import { trackPiece } from '../lib/tracking'
import { useOrders } from '../model/useOrders'

/** Guest order tracking: order number and email in, every piece's progress out. */
export function OrderTrackingPage() {
  const [params, setParams] = useSearchParams()
  const { orders } = useOrders()
  const orderId = params.get('order') ?? ''
  const email = params.get('email') ?? ''

  const order = orders.find(
    (candidate) =>
      candidate.number === orderId.trim() &&
      candidate.customer.email.toLowerCase() === email.trim().toLowerCase(),
  )
  const searched = Boolean(orderId || email)

  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setParams({ order: String(data.get('order') ?? ''), email: String(data.get('email') ?? '') })
  }

  const placed = order ? parseLocalDate(order.placedAt) : null
  const placedLabel = placed?.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

  return (
    <>
      <Section
        spacing="sm"
        className="border-b border-line"
        containerClassName="flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <Eyebrow>Track an order</Eyebrow>
          <h1 className="mt-2 font-serif text-5xl font-normal tracking-tight">
            {order ? `Order ${order.number}` : 'Where is it now?'}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {order
              ? `Placed ${placedLabel} · ${spellCount(order.items.length)} pieces, travelling separately`
              : 'Use the order number and email from your receipt.'}
          </p>
        </div>
        <form onSubmit={find} className="flex flex-wrap items-end gap-3" aria-label="Find an order">
          <Field label="Order number">
            <TextInput
              name="order"
              defaultValue={orderId}
              placeholder="2611-0042"
              required
              className="w-36"
            />
          </Field>
          <Field label="Email">
            <TextInput
              name="email"
              type="email"
              defaultValue={email}
              placeholder="you@example.com"
              required
              className="w-52"
            />
          </Field>
          <button type="submit" className={buttonStyles({ variant: 'outline', className: 'h-10' })}>
            Find it
          </button>
        </form>
      </Section>

      <Section spacing="sm">
        {!order && searched && (
          <p role="alert" className="text-xs text-ink">
            We couldn’t find that order. Check the number and the email you used at checkout.
          </p>
        )}

        {order && (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
            <ul className="space-y-4">
              {order.items.map((item) => {
                const tracking = trackPiece(item, order)
                return (
                  <li key={item.id}>
                    <StatusCard
                      image={item.image}
                      title={item.name}
                      subtitle={`Nº ${item.passportNumber}`}
                      facts={[
                        { label: 'Status', value: tracking.status, accent: true },
                        { label: 'Collect', value: tracking.collect },
                        { label: 'Last update', value: tracking.lastUpdate },
                      ]}
                      steps={tracking.steps}
                    />
                  </li>
                )
              })}
            </ul>

            <Card tone="sand" className="p-5">
              <Eyebrow>Your order</Eyebrow>
              <DescriptionList
                dividers={false}
                className="mt-2"
                items={[
                  { label: 'Paid', value: `${formatPrice(order.totals.dueNow)} USD` },
                  {
                    label: 'Delivery',
                    value:
                      order.delivery.method === 'courier'
                        ? 'Your own courier'
                        : 'Collect at Vault 1',
                  },
                  {
                    label: 'To',
                    value: `${order.customer.name.charAt(0)}•••, ${order.customer.address.city}`,
                  },
                ]}
              />
              <p className="mt-3 border-t border-line pt-3 text-[11px] text-muted">
                We’ve emailed {maskEmail(order.customer.email)} at every step, starting when you
                paid ({placedLabel}).
              </p>
              <h2 className="mt-5 font-serif text-xl">Keep their passports in My Vault</h2>
              <p className="mt-1 text-[11px] text-muted">
                Create an account with this email and both passports move to you on delivery.
              </p>
              <Link to={routes.signIn} className={buttonStyles({ className: 'mt-4 h-10 w-full' })}>
                Create an account
              </Link>
              <TextLink to={routes.concierge} className="mt-3">
                Questions? Message the concierge
              </TextLink>
            </Card>
          </div>
        )}
      </Section>
    </>
  )
}
