import { withName } from '@/shared/lib/text'
import { useId, useState } from 'react'
import { Link } from 'react-router'
import { useSession } from '@/features/account'
import { routes } from '@/shared/config'
import { formatShortDate } from '@/shared/lib/date'
import {
  Button,
  buttonStyles,
  CodeInput,
  DescriptionList,
  RadioCard,
  TextButton,
  TextLink,
  type ProgressStep,
} from '@/shared/ui'
import { OnboardingFrame, RoleIntro, RoleStamp } from '../components/RoleFrames'

type Stage = 'intro' | 'identity' | 'payouts' | 'two-step' | 'done'
const ORDER: readonly Stage[] = ['identity', 'payouts', 'two-step', 'done']

/** Becoming a seller: confirm it's you, where we pay you, two-step sign-in, stamp. */
export function BecomeSellerPage() {
  const { user, enableRole, setMode } = useSession()
  const [stage, setStage] = useState<Stage>('intro')
  const [idType, setIdType] = useState('passport')
  const [factor, setFactor] = useState('app')
  const [code, setCode] = useState('')
  const [today] = useState(() => formatShortDate(new Date()).replace(/^\w+ /, ''))
  const [stampedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  )
  const idName = useId()
  const factorName = useId()

  const rail = (current: Stage): ProgressStep[] => {
    const at = ORDER.indexOf(current)
    const state = (index: number) =>
      (index < at ? 'done' : index === at ? 'current' : 'upcoming') as ProgressStep['state']
    return [
      {
        id: 'identity',
        label: 'Confirm it’s you',
        caption: at > 0 ? `Done · checked ${today}` : at === 0 ? 'Now' : 'To come',
        state: state(0),
      },
      {
        id: 'payouts',
        label: 'Where we pay you',
        caption: at > 1 ? 'Done · bank ··· 0912' : at === 1 ? 'Now' : 'To come',
        state: state(1),
      },
      {
        id: 'two-step',
        label: 'Two-step sign-in',
        caption: at === 2 ? 'Now' : 'To come',
        state: state(2),
      },
      { id: 'stamp', label: 'Seller stamp', caption: 'Your desk opens', state: 'upcoming' },
    ]
  }

  if (stage === 'intro') {
    return (
      <RoleIntro
        eyebrow="Selling · same account"
        title="Sell a piece you own"
        intro={`You stay ${user?.firstName || 'yourself'}, signed in as you are. Selling adds a desk for your listings to your account.`}
        points={[
          {
            title: 'Send it in, insured',
            body: 'We collect it or you book a courier; it arrives sealed at Vault 1.',
          },
          {
            title: 'We check, grade and photograph it',
            body: 'Checked by a named service; every flaw photographed.',
          },
          {
            title: 'It joins a drop',
            body: 'You set the minimum. Offers below half of recent sales never reach you.',
          },
          {
            title: 'You’re paid',
            body: 'Within 7 days after completion: delivery plus the return window.',
          },
        ]}
        cardTitle="Before your first piece goes live"
        requirements={[
          { title: 'Confirm it’s you', body: 'ID photo and a selfie · about 3 min' },
          { title: 'Where we pay you', body: 'On Stripe’s secure page · about 4 min' },
          { title: 'Two-step sign-in', body: 'Required for sellers · about 1 min' },
        ]}
        startLabel="Start · about 8 minutes"
        onStart={() => setStage('identity')}
        footnote="Fees are shown before you accept any offer (rate TBD). You can stop and come back; we keep your place."
      />
    )
  }

  if (stage === 'done') {
    return (
      <RoleStamp
        role="Seller"
        stampedOn={stampedOn}
        title={withName('You’re a seller', user?.firstName)}
        intro="Same account, a new desk. Switch between Buying and Selling from your name, any time."
        summary={[
          { label: 'Identity', value: `Checked ${today}` },
          { label: 'Payouts', value: 'Bank ··· 0912 · via Stripe' },
          {
            label: 'Two-step',
            value: factor === 'app' ? 'On · authenticator app' : 'On · text message',
          },
        ]}
        actions={
          <>
            <Link to={`${routes.sell}/piece`} className={buttonStyles({ className: 'h-10 px-5' })}>
              Sell your first piece
            </Link>
            <Link
              to={routes.sell}
              className={buttonStyles({ variant: 'outline', className: 'h-10 px-5' })}
            >
              Go to your desk
            </Link>
            <TextLink to={routes.home}>Keep buying</TextLink>
          </>
        }
      />
    )
  }

  const frame = { railTitle: 'Becoming a seller', rail: rail(stage) }

  if (stage === 'identity') {
    return (
      <OnboardingFrame
        {...frame}
        step="Step 1 of 3"
        title="Confirm it’s you"
        intro="A photo of an ID, then a quick selfie. The check is done by Stripe Identity; we keep only the result, never the images."
      >
        <p className="text-xs font-medium text-ink">Which ID will you use?</p>
        <div className="mt-2 divide-y divide-line">
          {[
            ['passport', 'Passport'],
            ['licence', 'Driving licence'],
            ['national', 'National ID card'],
          ].map(([value = '', label = '']) => (
            <RadioCard
              key={value}
              variant="row"
              name={idName}
              value={value}
              checked={idType === value}
              onChange={() => setIdType(value)}
              title={label}
            />
          ))}
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-3 rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink">
          On a laptop? We’ll text you a link to take the photos on your phone.
          <TextButton>Text me a link</TextButton>
        </p>
        <div className="mt-6 flex items-center gap-5">
          <Button className="h-10 px-5" onClick={() => setStage('payouts')}>
            Continue
          </Button>
          <TextLink to={routes.home}>Save and finish later</TextLink>
        </div>
      </OnboardingFrame>
    )
  }

  if (stage === 'payouts') {
    return (
      <OnboardingFrame
        {...frame}
        step="Step 2 of 3"
        title="Where we pay you"
        intro="Payouts are set up on Stripe’s secure page, then you come straight back here. Samwab never sees your full bank details."
      >
        <DescriptionList
          className="border border-line bg-white px-4"
          items={[
            { label: 'When you’re paid', value: 'Within 7 days after completion' },
            { label: 'Completion', value: 'Delivery + the return window' },
            { label: 'Currency', value: 'USD to a US bank; NGN via Paystack in Nigeria' },
            { label: 'What Stripe asks', value: 'Legal name, date of birth, bank account' },
          ]}
        />
        <div className="mt-6 flex items-center gap-5">
          <Button className="h-10 px-5" onClick={() => setStage('two-step')}>
            Continue to Stripe ↗
          </Button>
          <TextButton onClick={() => setStage('identity')}>Back</TextButton>
        </div>
        <p className="mt-3 text-[10px] text-muted">
          Opens stripe.com in this tab. Takes about 4 minutes.
        </p>
      </OnboardingFrame>
    )
  }

  return (
    <OnboardingFrame
      {...frame}
      step="Step 3 of 3"
      title="Two-step sign-in"
      intro="Sellers have money moving through their account, so a second step is required when you sign in somewhere new or change payout details."
    >
      <div className="divide-y divide-line">
        <RadioCard
          variant="row"
          name={factorName}
          value="app"
          checked={factor === 'app'}
          onChange={() => setFactor('app')}
          title="Authenticator app (recommended)"
        />
        <RadioCard
          variant="row"
          name={factorName}
          value="sms"
          checked={factor === 'sms'}
          onChange={() => setFactor('sms')}
          title="Text message to ··· 4471"
        />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-5 rounded-[2px] bg-sand/80 p-4">
        {factor === 'app' && (
          <span aria-hidden className="size-24 border border-dashed border-ink/40 bg-white" />
        )}
        <div>
          <p className="mb-2 text-[11px] text-ink">
            {factor === 'app'
              ? 'Scan with your app, then type the 6-digit code'
              : 'Type the 6-digit code we texted you'}
          </p>
          <CodeInput value={code} onChange={setCode} label="Two-step code" />
        </div>
      </div>
      <div className="mt-6 flex items-center gap-5">
        <Button
          className="h-10 px-5"
          disabled={code.length < 6}
          onClick={() => {
            enableRole('selling', 'Desk open · no listings yet')
            setMode('Selling')
            setStage('done')
          }}
        >
          Turn on two-step
        </Button>
        <TextButton onClick={() => setStage('payouts')}>Back</TextButton>
      </div>
    </OnboardingFrame>
  )
}
