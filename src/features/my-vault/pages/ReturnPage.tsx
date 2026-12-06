import { useId, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  requestReturn,
  secondsUntil,
  useOrder,
  type NewReturnDto,
  type Order,
} from '@/features/checkout'
import type { Product } from '@/features/catalog'
import { isApiError } from '@/shared/api'
import { paths, routes } from '@/shared/config'
import { formatShortDate } from '@/shared/lib/date'
import { formatPrice } from '@/shared/lib/formatPrice'
import { pluralize, spellCount } from '@/shared/lib/text'
import {
  Button,
  DescriptionList,
  Field,
  Media,
  PhotoSlot,
  type ProgressStep,
  RadioCard,
  StatusCard,
  TextButton,
  TextInput,
  TextLink,
} from '@/shared/ui'
import { FlowFrame } from '../components/FlowFrame'
import { OutcomeLayout } from '../components/OutcomeLayout'
import { findHolding } from '../data/holdings.mock'

type Reason = 'changed-mind' | 'not-as-described'
type Step = 'why' | 'condition' | 'evidence' | 'sending' | 'describe' | 'started' | 'claim-sent'

/** What the API takes for a return (POST /api/v1/orders/{id}/returns/). */
type ReturnAnswer = NewReturnDto

const NOTE_LIMIT = 2_000

const conditionChecks = [
  'It hasn’t been worn or used',
  'Its Samwab tag is still attached',
  'Everything it came with is going back in the box',
] as const

/** Our Vault 1 photographs a buyer compares against, for a not-as-described claim. */
const comparisonShots = [
  { id: 'front', label: 'The front', focus: '' },
  { id: 'stamp', label: 'The stamp', focus: 'object-[50%_30%]' },
  { id: 'corners', label: 'Corners and base', focus: 'object-bottom' },
] as const

/** "11 h left", "40 min left": what is left of the 12 hours, by the server's clock. */
function timeLeft(until: string | null | undefined): string | undefined {
  if (!until) return undefined
  const seconds = secondsUntil(until)
  if (seconds <= 0) return undefined
  return seconds >= 3600
    ? `${Math.floor(seconds / 3600)} h left`
    : `${Math.max(1, Math.floor(seconds / 60))} min left`
}

interface ReturnFlowProps {
  product: Product
  orderNumber: string
  /** What she would get back. */
  refund: number
  /** Under the piece, e.g. "Nº 0042 17 · order 2612-0001 · delivered today, 10:42". */
  detail: string
  /** When the 12 hours end (ISO timestamp), for the "11 h left" note. */
  windowEndsAt?: string | null | undefined
  /** Where "Back" and "Keep it" lead. */
  backTo: string
  /**
   * Sends the return. Without it (placeholder data) the flow ends on its own "started" or
   * "claim sent" screen; with it, the caller moves on once it is sent.
   */
  onSubmit?: (answer: ReturnAnswer) => Promise<void>
}

/** Placeholder return for a piece in the demo member's vault. */
export function ReturnPage() {
  const { pieceId = '' } = useParams()
  const holding = findHolding(pieceId)
  if (!holding) throw new Response('Not in your vault', { status: 404 })
  const { product } = holding
  const orderNumber = holding.record?.orderId ?? ''
  return (
    <ReturnFlow
      product={product}
      orderNumber={orderNumber}
      refund={product.price}
      detail={`Nº ${product.passportNumber} · order ${orderNumber} · delivered today, 10:42`}
      backTo={paths.myVaultPiece(product.id)}
    />
  )
}

/** Asks for a return of a delivered order, inside its 12 hours (build E34). */
export function OrderReturnPage() {
  const { orderId = '' } = useParams()
  const result = useOrder(orderId)
  const navigate = useNavigate()

  if (result.status === 'missing') throw new Response('Order not found', { status: 404 })
  const { order } = result
  if (!order) {
    return (
      <FlowFrame
        step="Return"
        title={result.status === 'error' ? 'We couldn’t load this order.' : 'Loading your order…'}
        back={{ label: 'Back to your order', to: paths.order(orderId) }}
      />
    )
  }
  const first = order.items[0]
  if (!first || !canAskForReturn(order)) {
    return (
      <FlowFrame
        step={`Order ${order.number}`}
        title={
          order.returnRequest
            ? 'You’ve already asked to return this order.'
            : 'This order can’t be returned now.'
        }
        intro="Returns can be asked for within 12 hours of delivery."
        back={{ label: 'Back to your order', to: paths.order(order.id) }}
      />
    )
  }

  const placedId = order.id
  async function send(answer: ReturnAnswer) {
    await requestReturn(placedId, answer)
    result.retry()
    navigate(paths.order(placedId))
  }

  const delivered = order.deliveredAt ? new Date(order.deliveredAt) : null
  return (
    <ReturnFlow
      product={first}
      orderNumber={order.number}
      refund={order.totals.dueNow}
      detail={[
        first.passportNumber ? `Nº ${first.passportNumber}` : '',
        `order ${order.number}`,
        delivered ? `delivered ${formatShortDate(delivered)}` : '',
        order.items.length > 1 ? `with ${pluralize(order.items.length - 1, 'other piece')}` : '',
      ]
        .filter(Boolean)
        .join(' · ')}
      windowEndsAt={order.returnWindowEndsAt}
      backTo={paths.order(order.id)}
      onSubmit={send}
    />
  )
}

function canAskForReturn(order: Order): boolean {
  return (
    order.status === 'delivered' &&
    !order.returnRequest &&
    Boolean(order.returnWindowEndsAt && secondsUntil(order.returnWindowEndsAt) > 0)
  )
}

/**
 * Returns. Changed mind: why → as it arrived → how it gets back → started.
 * Not as described: why → (show us, placeholder only) → what's different → claim sent.
 */
function ReturnFlow({
  product,
  orderNumber,
  refund: refundAmount,
  detail,
  windowEndsAt,
  backTo,
  onSubmit,
}: ReturnFlowProps) {
  const reasonName = useId()
  const sendingName = useId()

  const [step, setStep] = useState<Step>('why')
  const [reason, setReason] = useState<Reason>('changed-mind')
  const [checks, setChecks] = useState<readonly string[]>(conditionChecks)
  const [photos, setPhotos] = useState<Record<string, boolean>>({})
  const [difference, setDifference] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState<string>()
  const [today] = useState(() => formatShortDate(new Date()))

  const refund = formatPrice(refundAmount)
  // The API takes her note but no photos, so photos are only asked for on placeholder data.
  const askPhotos = !onSubmit
  const photoCount = Object.values(photos).filter(Boolean).length
  const frame = { product, detail }
  const notAsDescribed = reason === 'not-as-described'
  const left = timeLeft(windowEndsAt) ?? (onSubmit ? undefined : '11 h left')
  const nav = (label: string, next: Step) => ({ label, onClick: () => setStep(next) })

  async function submit(answer: ReturnAnswer, done: Step) {
    if (!onSubmit) {
      setStep(done)
      return
    }
    setSending(true)
    setProblem(undefined)
    try {
      await onSubmit(answer)
    } catch (error) {
      setProblem(
        isApiError(error) ? error.message : 'We couldn’t send that. Please try again in a moment.',
      )
      setSending(false)
    }
  }

  const statusCard = (
    status: string,
    refundLabel: string,
    update: string,
    track: readonly ProgressStep[],
  ) => (
    <StatusCard
      image={product.image}
      title={product.name}
      subtitle={`Nº ${product.passportNumber}`}
      facts={[
        { label: 'Status', value: status, accent: true },
        { label: refundLabel, value: `${refund}, once it’s checked` },
        { label: 'Last update', value: update },
      ]}
      steps={track}
    />
  )

  const alert = problem && (
    <p role="alert" className="mt-4 text-[11px] text-danger">
      {problem}
    </p>
  )

  if (step === 'started') {
    return (
      <OutcomeLayout
        step={`Return · order ${orderNumber}`}
        title="Return started."
        intro="We’ve emailed you the vault address and a return reference for your courier."
        summaryTitle="Your return"
        summary={[
          { label: 'Piece', value: product.name },
          { label: 'Reason', value: 'Changed my mind' },
          { label: 'Sending', value: 'Your courier' },
          { label: 'Refund', value: `${refund} USD` },
          { label: 'Return shipping', value: 'To be confirmed' },
        ]}
      >
        {statusCard('Return started', 'Refund', `Today, ${today} · you started it`, [
          { id: 'started', label: 'Started', caption: 'Today', state: 'done' },
          { id: 'collected', label: 'Collected', caption: 'Next', state: 'current' },
          {
            id: 'checked',
            label: 'Checked at Vault 1',
            caption: 'Opened on camera',
            state: 'upcoming',
          },
          { id: 'refunded', label: 'Refunded', caption: refund, state: 'upcoming' },
        ])}
      </OutcomeLayout>
    )
  }

  if (step === 'claim-sent') {
    return (
      <OutcomeLayout
        step={`Claim · order ${orderNumber}`}
        title="Claim sent."
        intro={`A person is reading it now, with your ${spellCount(photoCount)} photos beside ours. We’ll message you with what happens next.`}
        summaryTitle="Your return"
        summary={[
          { label: 'Piece', value: product.name },
          { label: 'Reason', value: 'Not as described' },
          { label: 'Photos', value: `${photoCount} added` },
          { label: 'If we agree', value: `${refund} USD` },
          { label: 'Return shipping', value: 'To be confirmed' },
        ]}
      >
        {statusCard(
          'Claim sent',
          'If we agree',
          `Today, ${today} · you sent ${pluralize(photoCount, 'photo')}`,
          [
            { id: 'sent', label: 'Sent', caption: 'Today', state: 'done' },
            { id: 'read', label: 'Read by a person', caption: 'Now', state: 'current' },
            { id: 'collected', label: 'Collected', caption: 'If we agree', state: 'upcoming' },
            { id: 'refunded', label: 'Refunded', caption: refund, state: 'upcoming' },
          ],
        )}
      </OutcomeLayout>
    )
  }

  if (step === 'why') {
    return (
      <FlowFrame
        {...frame}
        back={{ label: 'Back', to: onSubmit ? backTo : routes.myVault }}
        step="Question 1 of 3"
        title="Why are you sending it back?"
      >
        <div className="space-y-2.5">
          <RadioCard
            name={reasonName}
            value="changed-mind"
            checked={!notAsDescribed}
            onChange={() => setReason('changed-mind')}
            title="I’ve changed my mind"
            description="Send it back as it arrived, within 12 hours of delivery."
            {...(left ? { aside: left } : {})}
          />
          <RadioCard
            name={reasonName}
            value="not-as-described"
            checked={notAsDescribed}
            onChange={() => setReason('not-as-described')}
            title="It isn’t as described"
            description="It differs from its passport or its photographs. Tell us within 12 hours of delivery."
            {...(left ? { aside: left } : {})}
          />
        </div>
        <p className="mt-4 text-[11px] text-muted">
          {notAsDescribed ? 'If we agree, you’re' : 'You’re'} refunded {refund} the way you paid,
          once it’s checked at the vault.
        </p>
        <div className="mt-6 flex items-center gap-5">
          <Button
            className="h-11 px-6"
            onClick={() =>
              setStep(notAsDescribed ? (askPhotos ? 'evidence' : 'describe') : 'condition')
            }
          >
            Next question
          </Button>
          <TextLink to={backTo}>Keep it</TextLink>
        </div>
      </FlowFrame>
    )
  }

  if (step === 'condition') {
    return (
      <FlowFrame
        {...frame}
        back={nav('Back', 'why')}
        step="Question 2 of 3"
        title="Is it as it arrived?"
        intro="A change-of-mind return goes back the way it came to you."
      >
        <fieldset className="space-y-2.5 rounded-[2px] border border-line bg-white/70 p-4">
          <legend className="sr-only">Its condition</legend>
          {conditionChecks.map((check) => (
            <label key={check} className="flex cursor-pointer items-center gap-3 text-xs text-ink">
              <input
                type="checkbox"
                checked={checks.includes(check)}
                onChange={() =>
                  setChecks((current) =>
                    current.includes(check)
                      ? current.filter((item) => item !== check)
                      : [...current, check],
                  )
                }
                className="size-4 accent-espresso"
              />
              {check}
            </label>
          ))}
        </fieldset>
        <p className="mt-4 text-[11px] text-muted">
          We open it on camera at the vault and check it against its passport and photographs.
        </p>
        <div className="mt-6 flex items-center gap-5">
          <Button
            className="h-11 px-6"
            disabled={checks.length < conditionChecks.length}
            onClick={() => setStep('sending')}
          >
            Next question
          </Button>
          <TextButton onClick={() => setStep('why')}>Back</TextButton>
        </div>
      </FlowFrame>
    )
  }

  if (step === 'sending') {
    return (
      <FlowFrame
        {...frame}
        back={nav('Back', 'condition')}
        step="Question 3 of 3"
        title="How will it get back to us?"
      >
        <RadioCard
          name={sendingName}
          value="own-courier"
          checked
          onChange={() => undefined}
          title="Use your own courier"
          description="We give you the vault address and a return reference to write on the parcel."
        />
        <p className="mt-4 text-[11px] text-muted">Who pays return shipping: to be confirmed.</p>
        <div className="mt-6 flex items-center gap-5">
          <Button
            className="h-11 px-6"
            disabled={sending}
            onClick={() =>
              void submit(
                { reason: 'changed_mind', not_worn: true, tag_attached: true, all_included: true },
                'started',
              )
            }
          >
            {sending ? 'Starting…' : 'Start the return'}
          </Button>
          <TextButton onClick={() => setStep('condition')}>Back</TextButton>
        </div>
        {alert}
      </FlowFrame>
    )
  }

  if (step === 'evidence') {
    return (
      <FlowFrame
        {...frame}
        back={nav('Back', 'why')}
        step="Question 2 of 3"
        title="Show us what’s different."
        intro="Our photograph from the vault is on the left. Add yours beside it."
      >
        <ul className="space-y-3">
          {comparisonShots.map((shot) => (
            <li key={shot.id} className="grid grid-cols-[120px_1fr_1fr] items-center gap-3">
              <span className="text-[11px] text-ink">{shot.label}</span>
              <Media asset={product.image} className="aspect-[4/3]" imageClassName={shot.focus} />
              <PhotoSlot
                label={`Your photo: ${shot.label.toLowerCase()}`}
                className="aspect-[4/3]"
                onChange={(file) =>
                  setPhotos((current) => ({ ...current, [shot.id]: Boolean(file) }))
                }
              />
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-center gap-5">
          <Button className="h-11 px-6" onClick={() => setStep('describe')}>
            Next question
          </Button>
          <TextButton onClick={() => setStep('why')}>Back</TextButton>
        </div>
      </FlowFrame>
    )
  }

  const describeBack: Step = askPhotos ? 'evidence' : 'why'
  return (
    <FlowFrame
      {...frame}
      back={nav('Back', describeBack)}
      step={askPhotos ? 'Question 3 of 3' : 'Question 2 of 2'}
      title="What’s different?"
    >
      <Field
        label="In a sentence or two"
        hint={
          askPhotos
            ? `${pluralize(photoCount, 'photo')} added`
            : `${difference.length.toLocaleString('en-US')} / ${NOTE_LIMIT.toLocaleString('en-US')}`
        }
      >
        <TextInput
          value={difference}
          maxLength={NOTE_LIMIT}
          onChange={(event) => setDifference(event.target.value)}
          placeholder="There’s a mark on the front corner that isn’t on its passport."
        />
      </Field>
      <DescriptionList
        dividers={false}
        className="mt-5 rounded-[2px] bg-sand/80 px-5 py-3"
        items={[
          { label: 'If we agree', value: `Full refund · ${refund} USD` },
          { label: 'Return shipping', value: 'To be confirmed' },
          { label: 'Refunded', value: 'The way you paid, once it’s checked at the vault' },
        ]}
      />
      <p className="mt-4 text-[11px] text-muted">
        A person reads every claim. How fast we reply: to be confirmed.
      </p>
      <div className="mt-6 flex items-center gap-5">
        <Button
          className="h-11 px-6"
          disabled={!difference.trim() || sending}
          onClick={() =>
            void submit({ reason: 'not_as_described', note: difference.trim() }, 'claim-sent')
          }
        >
          {sending ? 'Sending…' : 'Send the claim'}
        </Button>
        <TextButton onClick={() => setStep(describeBack)}>Back</TextButton>
      </div>
      {alert}
    </FlowFrame>
  )
}
