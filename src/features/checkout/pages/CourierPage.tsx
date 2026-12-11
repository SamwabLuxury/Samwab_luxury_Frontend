import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { isApiError } from '@/shared/api'
import { notFound, useParams } from '@/shared/router'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Button, Container, Field, TextInput, TextLink } from '@/shared/ui'
import { bookCourier } from '../api/ordersApi'
import { OrderLine } from '../components/OrderLine'
import {
  clockAt,
  dayChip,
  demoHandOver,
  hoursRows,
  parseClock,
  pickupLabel,
  pickupPhrase,
  shortPieceName,
  trackingUrl,
  zonedIso,
} from '../lib/vaultTime'
import { useOrder } from '../model/useOrder'
import type { CourierBooking, HandOver, Order } from '../types'

/** The couriers in the Figma; "Other" asks for the name. */
const COURIERS = ['UPS', 'FedEx', 'USPS', 'DHL'] as const
const OTHER = 'Other'
const API = process.env.NEXT_PUBLIC_DATA_SOURCE === 'api'
const SAVED_TOAST_MS = 10_000

interface Answer {
  courier: string
  otherCourier: string
  date: string
  time: string
  tracking: string
  agent: string
}

type Errors = Partial<Record<'courier' | 'date' | 'time' | 'form', string>>

/** "your Kelly", or "your pieces" for an order of several. */
function yourPieces(order: Order): string {
  const [first] = order.items
  return order.items.length === 1 && first ? `your ${shortPieceName(first.name)}` : 'your pieces'
}

/** The answer she started from: her booking if she has one, else empty. */
function startingAnswer(courier: CourierBooking | null | undefined, timeZone: string): Answer {
  const known = courier?.carrier ?? ''
  const listed = (COURIERS as readonly string[]).includes(known)
  const at = courier?.collectionAt
  return {
    courier: known ? (listed ? known : OTHER) : '',
    otherCourier: known && !listed ? known : '',
    date: at ? new Date(at).toLocaleDateString('en-CA', { timeZone }) : '',
    time: at ? clockAt(at, timeZone) : '',
    tracking: courier?.trackingNumber ?? '',
    agent: courier?.agentName ?? '',
  }
}

/** Checks her answer against the vault's day (Figma "2 Field errors"). */
function check(answer: Answer, handOver: HandOver, now: Date): Errors {
  const errors: Errors = {}
  const carrier = answer.courier === OTHER ? answer.otherCourier.trim() : answer.courier
  if (!carrier) errors.courier = 'Choose a courier, or pick Other and type its name.'
  const day = handOver.openDays.find((open) => open.date === answer.date)
  if (!day) errors.date = 'Choose the day your courier comes.'
  const clock = parseClock(answer.time)
  if (!clock) {
    errors.time = 'Type the time on a 24-hour clock, like 14:00.'
  } else if (day) {
    const at = new Date(zonedIso(day.date, clock, handOver.timezone))
    const opens = new Date(day.opensAt)
    const closes = new Date(day.closesAt)
    const today = day.date === now.toLocaleDateString('en-CA', { timeZone: handOver.timezone })
    if (at < opens || at >= closes || at <= now) {
      errors.time = today
        ? `It’s ${clockAt(now.toISOString(), handOver.timezone)} now. Today the vault hands over until ${clockAt(day.closesAt, handOver.timezone)}.`
        : `That day the vault hands over ${clockAt(day.opensAt, handOver.timezone)}–${clockAt(day.closesAt, handOver.timezone)}.`
    }
  }
  return errors
}

/** "Book your courier" (Figma 08b): her courier, the pickup, and then the hand-over. */
export function CourierPage() {
  const { orderId = '' } = useParams()
  const result = useOrder(orderId)
  const [demoVault] = useState(() => demoHandOver())
  // Placeholder data only: the booking she saves stays on this page.
  const [demoCourier, setDemoCourier] = useState<CourierBooking | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!saved) return undefined
    const timer = window.setTimeout(() => setSaved(false), SAVED_TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [saved])

  if (result.status === 'missing') notFound()
  const { order } = result
  if (!order) {
    return (
      <Notice
        orderId={orderId}
        title={result.status === 'error' ? 'We couldn’t load this order.' : 'Loading your order…'}
        retry={result.status === 'error' ? result.retry : undefined}
      />
    )
  }
  const handOver = order.handOver ?? (API ? null : demoVault)
  if (!handOver) {
    return (
      <Notice
        orderId={order.id}
        eyebrow={`Order ${order.number}`}
        title={
          order.status === 'pending_payment'
            ? 'Pay for this order before you book a courier.'
            : 'This order doesn’t need a courier from you.'
        }
      />
    )
  }
  const courier = API ? order.courier : demoCourier

  async function save(booking: CourierBooking) {
    if (API) {
      await bookCourier(order!.id, {
        carrier: booking.carrier,
        collection_at: booking.collectionAt ?? '',
        tracking_number: booking.trackingNumber,
        agent_name: booking.agentName,
      })
      result.retry()
    } else {
      setDemoCourier(booking)
    }
    setSaved(true)
  }

  return (
    <CourierScreen
      order={order}
      handOver={handOver}
      courier={courier ?? null}
      saved={saved}
      onSave={save}
    />
  )
}

interface CourierScreenProps {
  order: Order
  handOver: HandOver
  courier: CourierBooking | null
  saved: boolean
  onSave: (booking: CourierBooking) => Promise<void>
  /** For tests: the time "now" on the vault's clock. */
  now?: Date
}

/** The six states of the Figma, from the order, the vault and her booking. */
export function CourierScreen({
  order,
  handOver,
  courier,
  saved,
  onSave,
  now,
}: CourierScreenProps) {
  const [editing, setEditing] = useState(false)
  const handedOver = courier?.status === 'handed_over'
  const showForm = !handedOver && (!courier || editing)
  const tz = handOver.timezone
  const pieces = yourPieces(order)

  let title: string
  let intro: string
  if (handedOver && courier) {
    const who = courier.agentName || 'Your courier'
    const when = courier.handedOverAt ? ` on ${pickupPhrase(courier.handedOverAt, tz)}` : ''
    title = 'Handed over to your courier.'
    intro = `${who} collected ${pieces} from ${handOver.vault}${when}. It is with ${courier.carrier} now.`
  } else if (courier && !editing) {
    title = 'Your courier is booked.'
    intro = `${courier.carrier} collects ${pieces} from ${handOver.vault}${courier.collectionAt ? ` on ${pickupPhrase(courier.collectionAt, tz)}` : ''}. We have told the vault team.`
  } else if (courier) {
    title = 'Change your booking.'
    intro = 'Update who is coming and when. You can change this until the courier arrives.'
  } else {
    title = 'Has your courier been booked?'
    intro = `${pieces.charAt(0).toUpperCase()}${pieces.slice(1)} ${order.items.length === 1 ? 'is' : 'are'} packed and sealed at ${handOver.vault}. Book any insured courier, then tell us who is coming and when.`
  }

  return (
    <Container className="pt-8 pb-16 md:pt-14 md:pb-24">
      {saved && (
        <p
          role="status"
          className="fixed inset-x-4 top-28 z-40 mx-auto flex max-w-md items-center justify-center gap-3 bg-espresso px-5 py-3.5 text-[13px] text-cream shadow-2xl md:text-[12px]"
        >
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-gold" />
          Booking saved. We have emailed you a copy.
        </p>
      )}
      <p className="text-[13px] tracking-[0.14em] text-ink uppercase md:text-micro md:tracking-[0.18em]">
        <TextLink to={paths.order(order.id)} className="no-underline">
          My Vault
        </TextLink>
        <span aria-hidden className="mx-2 text-muted">
          ·
        </span>
        Order {order.number}
      </p>
      <h1 className="mt-3 max-w-[24ch] font-serif text-[36px] leading-[1.05] text-ink md:text-[52px]">
        {title}
      </h1>
      <p className="mt-4 max-w-[62ch] text-[16px] leading-relaxed text-muted md:font-serif md:text-[20px] md:leading-snug">
        {intro}
      </p>

      <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16 xl:gap-24">
        <VaultCard
          order={order}
          handOver={handOver}
          collected={handedOver}
          className="lg:order-2 lg:self-start"
        />
        <div className="lg:order-1">
          {showForm ? (
            <CourierForm
              key={courier ? 'change' : 'new'}
              handOver={handOver}
              courier={courier}
              now={now}
              onSave={async (booking) => {
                await onSave(booking)
                setEditing(false)
              }}
              onCancel={courier ? () => setEditing(false) : undefined}
            />
          ) : handedOver && courier ? (
            <HandedOver order={order} courier={courier} handOver={handOver} />
          ) : courier ? (
            <Booked
              order={order}
              courier={courier}
              handOver={handOver}
              onChange={() => setEditing(true)}
            />
          ) : null}
        </div>
      </div>
    </Container>
  )
}

/** "Your order" and where it is collected from, with the hours (the sand card). */
function VaultCard({
  order,
  handOver,
  collected,
  className,
}: {
  order: Order
  handOver: HandOver
  collected: boolean
  className?: string
}) {
  const rows = hoursRows(handOver.hours)
  return (
    <aside
      aria-label="Your order and the vault"
      className={cn('bg-sand px-5 py-6 md:px-7 md:py-7', className)}
    >
      <h2 className="text-[13px] tracking-[0.14em] text-ink uppercase md:text-micro md:tracking-[0.18em]">
        Your order
      </h2>
      <ul className="mt-4 space-y-4 border-b border-ink/10 pb-5">
        {order.items.map((item) => (
          <OrderLine key={item.id} product={item} />
        ))}
      </ul>
      <h2 className="mt-5 text-[13px] tracking-[0.14em] text-ink uppercase md:text-micro md:tracking-[0.18em]">
        {collected ? 'Collected from' : 'Pick up from'}
      </h2>
      <p className="mt-3 text-[16px] text-ink md:text-[15px]">
        {handOver.vault}, {handOver.place}
      </p>
      {handOver.address && (
        <address className="mt-1 text-[14px] leading-relaxed text-muted not-italic md:text-[13px]">
          {handOver.address.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </address>
      )}
      {rows.length > 0 && (
        <>
          <h3 className="mt-5 text-[14px] text-ink md:text-[13px]">Collection hours</h3>
          <dl className="mt-2 space-y-1.5 text-[14px] md:text-[13px]">
            {rows.map((row) => (
              <div key={row.days} className="flex justify-between gap-4">
                <dt className="text-muted">{row.days}</dt>
                <dd className="font-mono text-[13px] text-ink md:text-[12px]">{row.hours}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <p className="mt-5 border-t border-ink/10 pt-4 text-[14px] leading-relaxed text-muted md:text-[13px]">
        {collected
          ? `Collected with order number ${order.number}. The film and the seal number are on the custody record.`
          : `Your courier gives the order number ${order.number} at the desk. The hand-over is filmed and the seal number goes on the receipt.`}
      </p>
    </aside>
  )
}

/** One numbered step of the form: "01 Courier company". */
function Step({
  number,
  title,
  optional,
  children,
}: {
  number: string
  title: string
  optional?: boolean
  children: ReactNode
}) {
  const id = useId()
  return (
    <fieldset aria-labelledby={id} className="border-t border-line py-7 md:py-8">
      <h2 id={id} className="flex items-baseline gap-3 text-[20px] text-ink md:text-[22px]">
        <span className="font-mono text-[13px] text-muted">{number}</span>
        {title}
        {optional && (
          <span className="text-[12px] tracking-[0.14em] text-muted uppercase md:text-micro">
            Optional
          </span>
        )}
      </h2>
      <div className="mt-4">{children}</div>
    </fieldset>
  )
}

/** A tile that is really a radio button: arrow keys move between them, Space picks. */
function Tile({
  name,
  value,
  checked,
  onPick,
  invalid,
  children,
}: {
  name: string
  value: string
  checked: boolean
  onPick: (value: string) => void
  invalid?: boolean
  children: ReactNode
}) {
  return (
    <label
      className={cn(
        'relative flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-[2px] border px-1 py-2.5 text-center text-[14px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink motion-reduce:transition-none md:text-[13px]',
        checked
          ? 'border-espresso bg-espresso text-cream'
          : cn('bg-paper text-ink hover:border-ink/50', invalid ? 'border-danger' : 'border-line'),
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onPick(value)}
        className="sr-only"
      />
      {children}
    </label>
  )
}

function CourierForm({
  handOver,
  courier,
  now,
  onSave,
  onCancel,
}: {
  handOver: HandOver
  courier: CourierBooking | null
  now: Date | undefined
  onSave: (booking: CourierBooking) => Promise<void>
  onCancel: (() => void) | undefined
}) {
  const tz = handOver.timezone
  const [answer, setAnswer] = useState<Answer>(() => startingAnswer(courier, tz))
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const courierName = useId()
  const dayName = useId()
  const set = (part: Partial<Answer>) => setAnswer((before) => ({ ...before, ...part }))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = check(answer, handOver, now ?? new Date())
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const clock = parseClock(answer.time) as string
    setSaving(true)
    try {
      await onSave({
        carrier: answer.courier === OTHER ? answer.otherCourier.trim() : answer.courier,
        collectionAt: zonedIso(answer.date, clock, tz),
        trackingNumber: answer.tracking.trim(),
        agentName: answer.agent.replace(/\s+/g, ' ').trim(),
        status: 'booked',
        handedOverAt: null,
        sealNumber: '',
      })
    } catch (error) {
      if (
        isApiError(error) &&
        (error.code === 'collection_outside_hours' || error.code === 'collection_time_past')
      ) {
        setErrors({ time: error.message })
      } else {
        setErrors({
          form: isApiError(error)
            ? error.message
            : 'We couldn’t save your booking. Check your connection and try again.',
        })
      }
    } finally {
      setSaving(false)
    }
  }

  // Read the clock once, when the form opens, so the page stays still while she types.
  const [today] = useState(() => (now ?? new Date()).toLocaleDateString('en-CA', { timeZone: tz }))

  return (
    <form noValidate onSubmit={(event) => void submit(event)} aria-busy={saving}>
      <Step number="01" title="Courier company">
        <div
          role="radiogroup"
          aria-label="Courier company"
          aria-invalid={errors.courier ? true : undefined}
          className="grid grid-cols-5 gap-1.5 md:gap-2"
        >
          {[...COURIERS, OTHER].map((name) => (
            <Tile
              key={name}
              name={courierName}
              value={name}
              checked={answer.courier === name}
              invalid={Boolean(errors.courier)}
              onPick={(value) => set({ courier: value })}
            >
              {name}
            </Tile>
          ))}
        </div>
        {answer.courier === OTHER && (
          <Field label="Courier name" className="mt-4">
            <TextInput
              maxLength={40}
              autoComplete="off"
              value={answer.otherCourier}
              onChange={(event) => set({ otherCourier: event.target.value })}
            />
          </Field>
        )}
        <p
          role={errors.courier ? 'alert' : undefined}
          className={cn(
            'mt-3 text-[14px] md:text-[12px]',
            errors.courier ? 'text-danger' : 'text-muted',
          )}
        >
          {errors.courier ??
            'Book with the courier first. Any insured service is fine; declare the full value when you book.'}
        </p>
      </Step>

      <Step number="02" title="Pickup date and time">
        <div role="radiogroup" aria-label="Pickup day" className="grid grid-cols-5 gap-2">
          {handOver.openDays.map((day) => {
            const chip = dayChip(day, tz)
            return (
              <Tile
                key={day.date}
                name={dayName}
                value={day.date}
                checked={answer.date === day.date}
                invalid={Boolean(errors.date)}
                onPick={(value) => set({ date: value })}
              >
                <span className="text-[11px] tracking-[0.12em] uppercase">{chip.weekday}</span>
                <span className="font-serif text-[20px] leading-tight">{chip.date}</span>
                {day.date === today && <span className="sr-only">(today)</span>}
              </Tile>
            )
          })}
        </div>
        {errors.date && (
          <p role="alert" className="mt-2 text-[14px] text-danger md:text-[12px]">
            {errors.date}
          </p>
        )}
        <div className="mt-5 grid gap-4 md:grid-cols-[200px_minmax(0,1fr)] md:items-start md:gap-6">
          <Field label="Time" hint="24-hour clock" error={errors.time}>
            <TextInput
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 14:00"
              maxLength={5}
              value={answer.time}
              onChange={(event) => set({ time: event.target.value })}
            />
          </Field>
          {handOver.hours && (
            <p className="text-[14px] leading-relaxed text-muted md:mt-6 md:text-[12px]">
              <span className="block text-ink">The vault hands over</span>
              {handOver.hours.replace(', ', ' · ')}
            </p>
          )}
        </div>
      </Step>

      <Step number="03" title="Tracking number" optional>
        <Field label="Tracking number" hint="Add it now or later. We show it on your order page.">
          <TextInput
            maxLength={60}
            autoComplete="off"
            placeholder="e.g. 7781 2290 4410"
            value={answer.tracking}
            onChange={(event) => set({ tracking: event.target.value })}
          />
        </Field>
      </Step>

      <Step number="04" title="Who is collecting" optional>
        <Field
          label="Full name of the person collecting"
          hint="Staff check their ID against this name at the hand-over."
        >
          <TextInput
            maxLength={160}
            autoComplete="off"
            placeholder="As it appears on their photo ID"
            value={answer.agent}
            onChange={(event) => set({ agent: event.target.value })}
          />
        </Field>
      </Step>

      <div className="flex flex-col gap-3 border-t border-line pt-7 md:flex-row md:items-center md:gap-5">
        <Button type="submit" className="h-12 w-full px-7 md:h-11 md:w-auto" disabled={saving}>
          {saving ? 'Saving your booking…' : courier ? 'Save changes' : 'Save booking'}
        </Button>
        {onCancel && (
          <Button
            variant="outline"
            className="h-12 w-full px-7 md:h-11 md:w-auto"
            onClick={onCancel}
          >
            Keep my booking
          </Button>
        )}
        <p className="text-[14px] text-muted md:text-[12px]">
          You can change this until the courier arrives.
        </p>
      </div>
      {errors.form && (
        <p role="alert" className="mt-3 text-[14px] text-danger md:text-[12px]">
          {errors.form}
        </p>
      )}
    </form>
  )
}

/** A white card with a status line and label/value rows (Booked, Handed over). */
function SummaryCard({
  status,
  heading,
  action,
  rows,
}: {
  status: string
  heading: string
  action?: ReactNode
  rows: { label: string; value: ReactNode; mono?: boolean; extra?: ReactNode }[]
}) {
  return (
    <section className="border border-line bg-paper">
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 md:px-6">
        <div>
          <p className="flex items-center gap-2 text-[14px] text-ink md:text-[12px]">
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            {status}
          </p>
          <h2 className="mt-1.5 text-[19px] text-ink md:text-[19px]">{heading}</h2>
        </div>
        {action}
      </div>
      <dl>
        {rows.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0 md:grid-cols-[150px_minmax(0,1fr)_auto] md:px-6"
          >
            <dt className="text-[14px] text-muted md:text-[13px]">{row.label}</dt>
            <dd className={cn('text-[15px] text-ink md:text-[14px]', row.mono && 'font-mono')}>
              {row.value}
            </dd>
            {row.extra && <dd className="col-span-2 md:col-span-1">{row.extra}</dd>}
          </div>
        ))}
      </dl>
    </section>
  )
}

/** Numbered steps under the card: a real sequence, in order. */
function NextSteps({ title, steps }: { title: string; steps: readonly string[] }) {
  return (
    <section className="mt-10">
      <h2 className="text-[20px] text-ink md:text-[19px]">{title}</h2>
      <ol className="mt-4 space-y-3">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-4 text-[15px] leading-relaxed text-ink md:text-[14px]">
            <span className="font-mono text-[13px] text-muted">
              {String(index + 1).padStart(2, '0')}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </section>
  )
}

function Booked({
  order,
  courier,
  handOver,
  onChange,
}: {
  order: Order
  courier: CourierBooking
  handOver: HandOver
  onChange: () => void
}) {
  const id = courier.agentName
    ? `check the photo ID against ${courier.agentName}`
    : 'check the courier’s photo ID'
  return (
    <>
      <SummaryCard
        status="Booked · waiting for pickup"
        heading="Your booking"
        action={
          <Button variant="outline" className="h-11 shrink-0 px-6" onClick={onChange}>
            Change
          </Button>
        }
        rows={[
          { label: 'Courier', value: courier.carrier },
          {
            label: 'Pickup',
            value: courier.collectionAt
              ? pickupLabel(courier.collectionAt, handOver.timezone)
              : '—',
          },
          {
            label: 'Tracking number',
            value: courier.trackingNumber || 'Not added yet',
            mono: Boolean(courier.trackingNumber),
          },
          { label: 'Person collecting', value: courier.agentName || 'Not added yet' },
        ]}
      />
      <NextSteps
        title="At the hand-over"
        steps={[
          `Staff ask for the order number ${order.number} and ${id}.`,
          'It leaves in its sealed box. The hand-over is filmed and the seal number goes on the receipt.',
          'We email you when it is handed over. Your 12-hour window to change your mind starts on delivery.',
        ]}
      />
    </>
  )
}

function HandedOver({
  order,
  courier,
  handOver,
}: {
  order: Order
  courier: CourierBooking
  handOver: HandOver
}) {
  const track = trackingUrl(courier.carrier, courier.trackingNumber)
  const who = courier.agentName || 'your courier'
  const when = courier.handedOverAt
    ? ` on ${pickupLabel(courier.handedOverAt, handOver.timezone)}`
    : ''
  const [first] = order.items
  const piece =
    order.items.length === 1 && first ? `the ${shortPieceName(first.name)}` : 'your pieces'
  return (
    <>
      <SummaryCard
        status="Handed over"
        heading={`Collected by ${who}${when}`}
        rows={[
          { label: 'Courier', value: courier.carrier },
          {
            label: 'Tracking number',
            value: courier.trackingNumber || 'Ask your courier',
            mono: Boolean(courier.trackingNumber),
            extra: track ? (
              <a
                href={track}
                target="_blank"
                rel="noreferrer"
                className="text-[14px] text-ink underline underline-offset-2 md:text-[13px]"
              >
                Track with {courier.carrier}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : undefined,
          },
          { label: 'Seal number', value: courier.sealNumber || '—', mono: true },
          { label: 'Hand-over', value: 'Filmed at the front desk' },
        ]}
      />
      <NextSteps
        title="What happens next"
        steps={[
          `${courier.carrier} brings ${piece} to you. Follow it with the tracking number above.`,
          courier.sealNumber
            ? `When it arrives, check the seal number matches ${courier.sealNumber} before you open it.`
            : 'When it arrives, check the seal number on your receipt before you open it.',
          'Change your mind within 12 hours of delivery.',
        ]}
      />
    </>
  )
}

/** Loading, a failed load, or an order that doesn't need her courier. */
function Notice({
  orderId,
  title,
  eyebrow = 'Your order',
  retry,
}: {
  orderId: string
  title: string
  eyebrow?: string
  retry?: (() => void) | undefined
}) {
  return (
    <Container className="pt-10 pb-20 md:pt-16">
      <p className="text-[13px] tracking-[0.14em] text-ink uppercase md:text-micro md:tracking-[0.18em]">
        {eyebrow}
      </p>
      <h1 className="mt-3 max-w-[22ch] font-serif text-[32px] leading-tight text-ink md:text-[44px]">
        {title}
      </h1>
      <div className="mt-6 flex flex-wrap gap-5">
        {retry && (
          <Button className="h-11 px-6" onClick={retry}>
            Try again
          </Button>
        )}
        <TextLink to={paths.order(orderId)}>Back to your order</TextLink>
      </div>
    </Container>
  )
}
