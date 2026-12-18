import { withName } from '@/shared/lib/text'
import { useEffect, useState } from 'react'
import { Link } from '@/shared/router'
import { useSession } from '@/features/account'
import { profileService, TwoStepScan } from '@/features/profile'
import { routes } from '@/shared/config'
import {
  Button,
  buttonStyles,
  DescriptionList,
  TextButton,
  TextLink,
  type ProgressStep,
} from '@/shared/ui'
import { OnboardingFrame, RoleIntro, RoleStamp } from '../components/RoleFrames'
import { SELLING_FEE_NOTE, SELLING_STEPS } from '../data/selling'

type Stage = 'intro' | 'identity' | 'payouts' | 'two-step' | 'done'
const ORDER: readonly Stage[] = ['identity', 'payouts', 'two-step', 'done']

/** Becoming a seller: confirm it's you, where we pay you, two-step sign-in, stamp. */
export function BecomeSellerPage() {
  const { user, enableRole, setMode } = useSession()
  const [stage, setStage] = useState<Stage>('intro')
  // F20e: two-step is her real authenticator (allauth), not a picture of one.
  const [twoStep, setTwoStep] = useState<'loading' | 'on' | 'off' | 'failed'>('loading')
  const [stampedOn] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  )
  useEffect(() => {
    if (stage !== 'two-step') return
    let active = true
    profileService()
      .getTwoStep()
      .then((found) => active && setTwoStep(found.on ? 'on' : 'off'))
      .catch(() => active && setTwoStep('failed'))
    return () => {
      active = false
    }
  }, [stage])

  const finish = () => {
    enableRole('selling', 'Desk open · no listings yet')
    setMode('Selling')
    setStage('done')
  }

  const rail = (current: Stage): ProgressStep[] => {
    const at = ORDER.indexOf(current)
    const state = (index: number) =>
      (index < at ? 'done' : index === at ? 'current' : 'upcoming') as ProgressStep['state']
    return [
      {
        id: 'identity',
        label: 'Confirm it’s you',
        caption: at > 0 ? 'Before your first payout' : at === 0 ? 'Now' : 'To come',
        state: state(0),
      },
      {
        id: 'payouts',
        label: 'Where we pay you',
        caption: at > 1 ? 'Before your first payout' : at === 1 ? 'Now' : 'To come',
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
        points={SELLING_STEPS}
        cardTitle="Before your first piece goes live"
        requirements={[
          { title: 'Confirm it’s you', body: 'ID photo and a selfie · before your first payout' },
          { title: 'Where we pay you', body: 'On Stripe’s secure page · before your first payout' },
          { title: 'Two-step sign-in', body: 'Required for sellers · about 1 min, now' },
        ]}
        startLabel="Start · about 2 minutes"
        onStart={() => setStage('identity')}
        footnote={`${SELLING_FEE_NOTE} You can stop and come back; we keep your place.`}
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
          { label: 'Identity', value: 'We’ll ask before your first payout' },
          { label: 'Payouts', value: 'Set up on Stripe before your first payout' },
          { label: 'Two-step', value: 'On · authenticator app' },
        ]}
        actions={
          <>
            <Link to={routes.sellNew} className={buttonStyles({ className: 'h-10 px-5' })}>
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
        intro="Before your first payout we’ll ask for a photo of your ID and a quick selfie. Stripe Identity checks them; we keep only the result, never the images."
      >
        <p className="rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink">
          Nothing to do now. You can list your first bag straight away; we’ll ask for this when your
          first sale is ready to pay out.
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
        intro="Before your first payout you’ll set up payouts on Stripe’s secure page. Samwab never sees your full bank details."
      >
        <DescriptionList
          className="border border-line bg-white px-4"
          items={[
            { label: 'When you’re paid', value: 'Within 7 days after completion' },
            { label: 'Completion', value: 'Delivery + the return window' },
            { label: 'Currency', value: 'USD to a US bank' },
            { label: 'What Stripe asks', value: 'Legal name, date of birth, bank account' },
          ]}
        />
        <p className="mt-4 rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink">
          Nothing to do now. We’ll send you to Stripe when your first sale is ready to pay out.
        </p>
        <div className="mt-6 flex items-center gap-5">
          <Button className="h-10 px-5" onClick={() => setStage('two-step')}>
            Continue
          </Button>
          <TextButton onClick={() => setStage('identity')}>Back</TextButton>
        </div>
      </OnboardingFrame>
    )
  }

  return (
    <OnboardingFrame
      {...frame}
      step="Step 3 of 3"
      title="Two-step sign-in"
      intro="Sellers have money moving through their account, so a second step is required when you sign in somewhere new or change payout details. You’ll need an authenticator app, such as Google Authenticator or 1Password."
    >
      {twoStep === 'loading' ? (
        <p aria-busy="true">Checking your account…</p>
      ) : twoStep === 'on' ? (
        <>
          <p className="rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink">
            Two-step sign-in is already on for your account. Nothing more to do here.
          </p>
          <div className="mt-6 flex items-center gap-5">
            <Button className="h-10 px-5" onClick={finish}>
              Finish
            </Button>
            <TextButton onClick={() => setStage('payouts')}>Back</TextButton>
          </div>
        </>
      ) : twoStep === 'failed' ? (
        <>
          <p role="alert" className="text-danger">
            We couldn’t check your sign-in settings. Check your connection and try again.
          </p>
          <div className="mt-6 flex items-center gap-5">
            <Button
              className="h-10 px-5"
              onClick={() => {
                setTwoStep('loading')
                profileService()
                  .getTwoStep()
                  .then((found) => setTwoStep(found.on ? 'on' : 'off'))
                  .catch(() => setTwoStep('failed'))
              }}
            >
              Try again
            </Button>
            <TextButton onClick={() => setStage('payouts')}>Back</TextButton>
          </div>
        </>
      ) : (
        <>
          <TwoStepScan onBack={() => setStage('payouts')} onConfirmed={finish} />
          <p className="mt-4 text-[11px] text-muted">
            Afterwards, save your recovery codes in{' '}
            <Link to={routes.profileSecurity} className="underline underline-offset-4">
              Sign-in and security
            </Link>{' '}
            in case you lose your phone.
          </p>
        </>
      )}
    </OnboardingFrame>
  )
}
