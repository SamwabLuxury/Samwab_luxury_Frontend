import { withName } from '@/shared/lib/text'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from '@/shared/router'
import {
  identityService,
  payoutService,
  type IdentityCheck,
  type PayoutSetup,
} from '@/features/sell-flow'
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
  const [search] = useSearchParams()
  // F24/F25: Stripe sends her back to step 1 (?step=identity) or 2 (?step=payouts).
  const [stage, setStage] = useState<Stage>(() => {
    const step = search.get('step')
    return step === 'payouts' || step === 'identity' ? step : 'intro'
  })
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
        caption: at > 0 ? 'Now or before you list' : at === 0 ? 'Now' : 'To come',
        state: state(0),
      },
      {
        id: 'payouts',
        label: 'Where we pay you',
        caption: at > 1 ? 'Now or before you list' : at === 1 ? 'Now' : 'To come',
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
          { title: 'Confirm it’s you', body: 'ID photo and a selfie · now or before you list' },
          { title: 'Where we pay you', body: 'On Stripe’s secure page · now or before you list' },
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
          { label: 'Identity', value: 'On Stripe · now or before you list' },
          { label: 'Payouts', value: 'On Stripe · now or before you list' },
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
        intro="A photo of your ID and a quick selfie, on Stripe’s secure page. Stripe Identity checks them; we keep only the result, never the images."
      >
        <IdentityNow />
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
        intro="You set up payouts on Stripe’s secure page. Samwab never sees or stores your bank details."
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
        <PayoutAccountNow />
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

/** Step 2's payout account, from the API (E58): set it up now on Stripe, or later. */
function PayoutAccountNow() {
  const navigate = useNavigate()
  const [setup, setSetup] = useState<PayoutSetup | null>(null)
  const [failed, setFailed] = useState(false)
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    payoutService.get(controller.signal).then(setSetup, () => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [])

  async function open() {
    setOpening(true)
    setFailed(false)
    try {
      const url = await payoutService.accountLink(`${routes.becomeSeller}?step=payouts`)
      if (url.startsWith('/')) {
        navigate(url, { replace: true })
        setSetup(await payoutService.get())
        setOpening(false)
      } else {
        window.location.assign(url)
      }
    } catch {
      setOpening(false)
      setFailed(true)
    }
  }

  const account = setup?.payout_account
  return (
    <div
      className="mt-4 rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink"
      aria-live="polite"
    >
      {failed ? (
        <p role="alert" className="text-danger">
          We couldn’t reach Stripe just now. You can set up payouts later, when you list your first
          bag.
        </p>
      ) : !account ? (
        <p>Checking your payout account…</p>
      ) : account.state === 'set_up' ? (
        <p>
          Payouts are set up: bank account ···· {account.bank_last4}, paid in{' '}
          {account.currency || 'USD'}.
        </p>
      ) : account.state === 'checking' ? (
        <p>Stripe is checking your bank account. You can carry on.</p>
      ) : (
        <>
          <p>
            {account.state === 'action_needed'
              ? 'Stripe needs a little more from you before it can pay you.'
              : 'Do it now, about 5 minutes, or later when you list your first bag.'}
          </p>
          <Button
            variant="outline"
            className="mt-3 h-10 px-5"
            disabled={opening}
            onClick={() => void open()}
          >
            {opening
              ? 'Opening Stripe…'
              : account.started
                ? 'Continue on Stripe'
                : 'Set up with Stripe'}
          </Button>
        </>
      )}
    </div>
  )
}

/** Step 1's ID check, from the API (E59): on Stripe's page now, or later. */
function IdentityNow() {
  const navigate = useNavigate()
  const [check, setCheck] = useState<IdentityCheck | null>(null)
  const [failed, setFailed] = useState(false)
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    identityService.get(controller.signal).then(setCheck, () => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [])

  async function open() {
    setOpening(true)
    setFailed(false)
    try {
      const url = await identityService.start(`${routes.becomeSeller}?step=identity`)
      if (url.startsWith('/')) {
        navigate(url, { replace: true })
        setCheck(await identityService.get())
        setOpening(false)
      } else {
        window.location.assign(url)
      }
    } catch {
      setOpening(false)
      setFailed(true)
    }
  }

  return (
    <div className="rounded-[2px] bg-sand/80 px-4 py-4 text-[11px] text-ink" aria-live="polite">
      {failed ? (
        <p role="alert" className="text-danger">
          We couldn’t reach Stripe just now. You can confirm it’s you later, before you list.
        </p>
      ) : !check ? (
        <p>Checking…</p>
      ) : check.state === 'verified' ? (
        <p>Confirmed. Stripe has checked your ID.</p>
      ) : check.state === 'processing' ? (
        <p>Stripe is checking your ID. This usually takes a few minutes; you can carry on.</p>
      ) : (
        <>
          <p className={check.state === 'try_again' ? 'text-danger' : undefined}>
            {check.state === 'try_again'
              ? check.problem
              : 'About 2 minutes. Have your driver’s license, passport or state ID with you.'}
          </p>
          <Button
            variant="outline"
            className="mt-3 h-10 px-5"
            disabled={opening}
            onClick={() => void open()}
          >
            {opening
              ? 'Opening Stripe…'
              : check.state === 'try_again'
                ? 'Try again on Stripe'
                : 'Confirm it’s you with Stripe'}
          </Button>
        </>
      )}
    </div>
  )
}
