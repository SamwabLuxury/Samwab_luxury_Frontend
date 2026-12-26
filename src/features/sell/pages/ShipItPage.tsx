import { useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { formatPrice } from '@/shared/lib/formatPrice'
import { formatVaultLongDate, formatVaultShortDate } from '@/shared/lib/date'
import { notFound, useParams } from '@/shared/router'
import { Button, Field, Section, SelectInput, TextInput, TextLink } from '@/shared/ui'
import type { Carrier, Sale, ShipTo } from '../api/salesApi'
import { salesService, useSale } from '../model/useSales'

/** Couriers she books herself (ML handoff "Ship it": US link-outs). */
const COURIERS: { value: Carrier; label: string; site: string }[] = [
  { value: 'ups', label: 'UPS', site: 'https://www.ups.com' },
  { value: 'fedex', label: 'FedEx', site: 'https://www.fedex.com' },
  { value: 'usps', label: 'USPS', site: 'https://www.usps.com' },
  { value: 'other', label: 'Another courier', site: '' },
]

function deadline(iso: string) {
  const weekday = new Date(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'America/Chicago',
  })
  return `${weekday} ${formatVaultLongDate(iso)}, 11:59 pm Chicago time`
}

const HEADINGS: Record<Sale['state'], (sale: Sale) => string> = {
  to_send: (sale) =>
    sale.shipBy ? `Send it by ${formatVaultShortDate(sale.shipBy)}.` : 'Send it to the buyer.',
  sent: () => 'It’s on its way.',
  delivered: () => 'The buyer has it.',
  done: () => 'The sale is final.',
  cancelled: () => 'This sale was cancelled.',
}

/**
 * S16 "Ship it" (F40, backend E75; ML handoff step 7). The Figma has no screen for it yet, so it
 * follows the written spec: where the bag goes, the three things to do, then the courier and
 * tracking number. The address is drawn as a parcel label: it is what she copies onto the box.
 */
export function ShipItPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const query = useSale(orderId)
  const [sale, setSale] = useState<Sale | null>(null)
  const shown = sale ?? query.data

  if (query.status === 'error' && isApiError(query.error, 'not_found')) notFound()

  return (
    <Section spacing="sm">
      <TextLink to={routes.sell} className="text-[11px]">
        ← Your selling desk
      </TextLink>

      {!shown ? (
        <p className="mt-8 text-sm text-muted" role="status">
          {query.status === 'error'
            ? 'We couldn’t load this sale. Refresh the page to try again.'
            : 'Loading…'}
        </p>
      ) : (
        <div className="mt-6 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <p className="text-[11px] text-muted">
              Sale {shown.orderNumber} · You receive {formatPrice(shown.youReceive)}
            </p>
            <h1 className="mt-2 font-serif text-4xl font-normal tracking-tight text-ink md:text-5xl">
              {HEADINGS[shown.state](shown)}
            </h1>
            <div className="mt-4 flex items-center gap-4">
              {shown.photoUrl ? (
                <img src={shown.photoUrl} alt="" className="size-14 shrink-0 object-cover" />
              ) : (
                <span aria-hidden className="size-14 shrink-0 bg-sand" />
              )}
              <p className="font-serif text-xl text-ink">{shown.title}</p>
            </div>
          </div>

          {/* On phones the label comes right after the bag: it is what she copies onto the box. */}
          {shown.shipTo && (
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <ParcelLabel to={shown.shipTo} />
            </div>
          )}

          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            {shown.state === 'to_send' && <SendSteps sale={shown} onSent={setSale} />}
            {shown.state !== 'to_send' && <AfterSending sale={shown} />}
          </div>
        </div>
      )}
    </Section>
  )
}

function ParcelLabel({ to }: { to: ShipTo }) {
  return (
    <aside aria-label="Send it to" className="self-start">
      <div className="border-2 border-ink bg-white p-6">
        <p className="text-[11px] text-muted">Send it to</p>
        <address className="mt-3 font-mono text-[15px] leading-relaxed text-ink not-italic">
          <span className="block">{to.recipientName}</span>
          <span className="block">{to.line1}</span>
          {to.line2 && <span className="block">{to.line2}</span>}
          <span className="block">
            {to.city}, {to.region} {to.postalCode}
          </span>
          <span className="block">{to.country === 'US' ? 'United States' : to.country}</span>
        </address>
      </div>
      <p className="mt-3 text-[11px] text-muted">
        Only you see this address, and only until the bag arrives. Use it for this parcel alone.
      </p>
    </aside>
  )
}

function SendSteps({ sale, onSent }: { sale: Sale; onSent: (sale: Sale) => void }) {
  const [carrier, setCarrier] = useState<Carrier | ''>('')
  const [carrierName, setCarrierName] = useState('')
  const [tracking, setTracking] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string>()

  async function send(event: FormEvent) {
    event.preventDefault()
    if (!carrier) {
      setProblem('Choose the courier you booked.')
      return
    }
    setSending(true)
    setProblem(undefined)
    try {
      onSent(
        await salesService.markSent(sale.id, {
          carrier,
          trackingNumber: tracking,
          ...(carrier === 'other' ? { carrierName } : {}),
        }),
      )
    } catch (error) {
      setProblem(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {sale.shipBy && (
        <p className="text-sm text-ink">
          The buyer has paid. Send it by {deadline(sale.shipBy)}. If it isn’t sent by then, the sale
          is cancelled and the buyer refunded.
        </p>
      )}

      <ol className="mt-8 space-y-6">
        <li className="grid grid-cols-[1.5rem_1fr] gap-3">
          <span className="font-serif text-xl text-gold-deep">1</span>
          <div>
            <p className="text-sm text-ink">Book a courier and pay for it.</p>
            <p className="mt-1 text-[11px] text-muted">
              Any courier with tracking.{' '}
              {COURIERS.filter((each) => each.site).map((each, index, list) => (
                <span key={each.value}>
                  <a
                    href={each.site}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-ink underline"
                  >
                    {each.label}
                  </a>
                  {index < list.length - 2 ? ', ' : index === list.length - 2 ? ' or ' : '.'}
                </span>
              ))}
            </p>
          </div>
        </li>
        <li className="grid grid-cols-[1.5rem_1fr] gap-3">
          <span className="font-serif text-xl text-gold-deep">2</span>
          <div>
            <p className="text-sm text-ink">Declare its full value when you book.</p>
            <p className="mt-1 text-[11px] text-muted">
              A courier’s standard cover is far below what a bag like this is worth. Pack it in a
              plain outer box, with nothing on the outside that says what is inside.
            </p>
          </div>
        </li>
        <li className="grid grid-cols-[1.5rem_1fr] gap-3">
          <span className="font-serif text-xl text-gold-deep">3</span>
          <form onSubmit={(event) => void send(event)} className="min-w-0">
            <p className="text-sm text-ink">Tell us once you’ve handed it over.</p>
            <p className="mt-1 text-[11px] text-muted">
              We email the buyer the courier and tracking number.
            </p>
            <div className="mt-4 grid max-w-md gap-4">
              <Field label="Courier">
                <SelectInput
                  value={carrier}
                  onChange={(event) => setCarrier(event.target.value as Carrier | '')}
                  placeholder="Choose the courier"
                  options={COURIERS.map(({ value, label }) => ({ value, label }))}
                />
              </Field>
              {carrier === 'other' && (
                <Field label="Courier’s name">
                  <TextInput
                    value={carrierName}
                    onChange={(event) => setCarrierName(event.target.value)}
                    maxLength={40}
                    autoComplete="off"
                  />
                </Field>
              )}
              <Field label="Tracking number">
                <TextInput
                  value={tracking}
                  onChange={(event) => setTracking(event.target.value)}
                  maxLength={60}
                  autoComplete="off"
                  spellCheck={false}
                  inputMode="text"
                />
              </Field>
            </div>
            {problem && (
              <p role="alert" className="mt-3 text-[11px] text-danger">
                {problem}
              </p>
            )}
            <Button type="submit" className="mt-5 h-10 px-6" disabled={sending}>
              {sending ? 'Saving…' : 'I’ve sent it'}
            </Button>
          </form>
        </li>
      </ol>

      <p className="mt-10 border-t border-line pt-4 text-[11px] text-muted">
        Delivery is by an independent courier. Samwab is not responsible for the courier’s service.
      </p>
    </>
  )
}

function AfterSending({ sale }: { sale: Sale }) {
  const shipment = sale.shipment
  return (
    <div className="space-y-4 text-sm text-ink">
      {shipment && (
        <p>
          Sent with {shipment.carrier}, tracking number{' '}
          <span className="font-mono text-[13px]">{shipment.trackingNumber}</span>
          {shipment.trackingUrl && (
            <>
              {'. '}
              <a
                href={shipment.trackingUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="underline"
              >
                Track it
              </a>
            </>
          )}
          .
        </p>
      )}
      {sale.state === 'sent' && (
        <p className="text-[11px] text-muted">
          The buyer has the tracking number. When it arrives they have 12 hours to ask for a return;
          then the sale is final.
        </p>
      )}
      {sale.state === 'delivered' && (
        <p className="text-[11px] text-muted">
          They have 12 hours from delivery to ask for a return; then the sale is final.
        </p>
      )}
      {sale.state === 'done' && (
        <p className="text-[11px] text-muted">
          Nothing more to do. We’ll be in touch about your payment.
        </p>
      )}
      {sale.state === 'cancelled' && (
        <p className="text-[11px] text-muted">
          It wasn’t sent in time, so the buyer was refunded in full. Please keep the bag.
        </p>
      )}
    </div>
  )
}
