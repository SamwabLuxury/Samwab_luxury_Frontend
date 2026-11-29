import { useId, useState } from 'react'
import { useParams } from 'react-router'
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

const conditionChecks = [
  'It hasn’t been worn or used',
  'Its Samwab tag is still attached',
  'Everything it came with is going back in the box',
] as const

/** Our photographs a buyer compares against, for a not-as-described claim. */
const comparisonShots = [
  { id: 'front', label: 'The front', focus: '' },
  { id: 'stamp', label: 'The stamp', focus: 'object-[50%_30%]' },
  { id: 'corners', label: 'Corners and base', focus: 'object-bottom' },
] as const

/**
 * Returns. Changed mind: why → as it arrived → how it gets back → started.
 * Not as described: why → show us → what's different → claim sent.
 */
export function ReturnPage() {
  const { pieceId = '' } = useParams()
  const holding = findHolding(pieceId)
  const reasonName = useId()
  const sendingName = useId()

  const [step, setStep] = useState<Step>('why')
  const [reason, setReason] = useState<Reason>('changed-mind')
  const [checks, setChecks] = useState<readonly string[]>(conditionChecks)
  const [photos, setPhotos] = useState<Record<string, boolean>>({})
  const [difference, setDifference] = useState('')
  const [today] = useState(() => formatShortDate(new Date()))
  if (!holding) throw new Response('Not in your vault', { status: 404 })

  const { product } = holding
  const refund = formatPrice(product.price)
  const orderId = holding.record?.orderId ?? ''
  const photoCount = Object.values(photos).filter(Boolean).length
  const frame = {
    product,
    detail: `Nº ${product.passportNumber} · order ${orderId} · delivered today, 10:42`,
  }
  const notAsDescribed = reason === 'not-as-described'
  const nav = (label: string, next: Step) => ({ label, onClick: () => setStep(next) })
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

  if (step === 'started') {
    return (
      <OutcomeLayout
        step={`Return · order ${orderId}`}
        title="Return started."
        intro="We’ve emailed you our Illinois return address and a return reference for your courier."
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
            label: 'Checked in Illinois',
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
        step={`Claim · order ${orderId}`}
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
        back={{ label: 'Back to My Vault', to: routes.myVault }}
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
            description="Send it back as it arrived, within 24 hours of delivery."
            aside="23 h left"
          />
          <RadioCard
            name={reasonName}
            value="not-as-described"
            checked={notAsDescribed}
            onChange={() => setReason('not-as-described')}
            title="It isn’t as described"
            description="It differs from its passport or its photographs. Tell us within 24 hours of delivery."
            aside="23 h left"
          />
        </div>
        <p className="mt-4 text-[11px] text-muted">
          {notAsDescribed ? 'If we agree, you’re' : 'You’re'} refunded {refund} the way you paid,
          once it’s back in Illinois and checked.
        </p>
        <div className="mt-6 flex items-center gap-5">
          <Button
            className="h-11 px-6"
            onClick={() => setStep(notAsDescribed ? 'evidence' : 'condition')}
          >
            Next question
          </Button>
          <TextLink to={paths.myVaultPiece(product.id)}>Keep it</TextLink>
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
          We check it in Illinois against its listing and photographs.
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
          description="We email you our Illinois address and a return reference."
        />
        <p className="mt-4 text-[11px] text-muted">Who pays return shipping: to be confirmed.</p>
        <div className="mt-6 flex items-center gap-5">
          <Button className="h-11 px-6" onClick={() => setStep('started')}>
            Start the return
          </Button>
          <TextButton onClick={() => setStep('condition')}>Back</TextButton>
        </div>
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
        intro="Our photograph is on the left. Add yours beside it."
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

  return (
    <FlowFrame
      {...frame}
      back={nav('Back', 'evidence')}
      step="Question 3 of 3"
      title="What’s different?"
    >
      <Field label="In a sentence or two" hint={`${pluralize(photoCount, 'photo')} added`}>
        <TextInput
          value={difference}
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
          { label: 'Refunded', value: 'The way you paid, once it’s back in Illinois and checked' },
        ]}
      />
      <p className="mt-4 text-[11px] text-muted">
        A person reads every claim. How fast we reply: to be confirmed.
      </p>
      <div className="mt-6 flex items-center gap-5">
        <Button
          className="h-11 px-6"
          disabled={!difference.trim()}
          onClick={() => setStep('claim-sent')}
        >
          Send the claim
        </Button>
        <TextButton onClick={() => setStep('evidence')}>Back</TextButton>
      </div>
    </FlowFrame>
  )
}
