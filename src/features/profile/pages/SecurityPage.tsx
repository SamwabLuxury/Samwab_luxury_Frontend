import { useState, type ReactNode } from 'react'
import { useSession, type AccountToast } from '@/features/account'
import { Link, useNavigate, useSearchParams } from '@/shared/router'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Button, buttonStyles, Container, LaptopIcon, MailIcon, PhoneIcon } from '@/shared/ui'
import { Breadcrumbs, Panel, Tag } from '../components/ProfileParts'
import {
  ChangePasswordSheet,
  ChooseTwoStepSheet,
  RecoveryCodesSheet,
  ScanSheet,
  SignOutOthersSheet,
  TurnOffTwoStepSheet,
  TwoStepOnSheet,
} from '../components/SecuritySteps'
import { describeDevice } from '../lib/device'
import { formatDay, formatShortDay, formatSince } from '../lib/format'
import { describeActivity, lastPasswordChange, locksSentence } from '../lib/security'
import { profileService } from '../model/profileService'
import type { ActivityEntry, SignedInDevice, TwoStepStatus } from '../model/types'
import {
  useActivity,
  useDevices,
  useNewSignIn,
  useProfile,
  useTwoStep,
} from '../model/useProfileData'
import { WasThisYou } from '../components/WasThisYou'
import { YourDataLinks } from './ProfilePage'

/** The steps that open over the page, kept in the address (?step=…) so Back closes them. */
const STEPS = [
  'password',
  'two-step',
  'two-step-scan',
  'recovery-codes',
  'new-recovery-codes',
  'two-step-on',
  'two-step-off',
  'sign-out-others',
] as const
type Step = (typeof STEPS)[number]

const isStep = (value: string | null): value is Step => STEPS.includes(value as Step)

/** "Sign-in and security" (Figma 07): the locks, ways in, two-step, devices and activity. */
export function SecurityPage() {
  const navigate = useNavigate()
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const profile = useProfile()
  const twoStep = useTwoStep()
  const devices = useDevices()
  const activity = useActivity()
  const newSignIn = useNewSignIn()
  const [signingOut, setSigningOut] = useState<number | null>(null)
  if (!user) return null

  const requested = params.get('step')
  const step = isStep(requested) ? requested : null
  const go = (next: Step | null) =>
    setParams(next ? { step: next } : {}, { replace: step !== null, preventScrollReset: true })
  const refresh = () => {
    profile.retry()
    twoStep.retry()
    devices.retry()
    activity.retry()
    newSignIn.retry()
  }
  const finish = (toast: AccountToast) => {
    refresh()
    navigate(routes.profileSecurity, { replace: true, state: { toast } })
  }

  const emailVerified = profile.data?.emailVerified ?? user.emailVerified
  const status: TwoStepStatus = twoStep.data ?? {
    on: profile.data?.twoStepOn ?? false,
    addedAt: null,
    recoveryCodes: null,
  }
  const signedIn = devices.data ?? []
  const events = activity.data ?? []

  async function signOutOne(device: SignedInDevice) {
    setSigningOut(device.id)
    try {
      await profileService().signOutDevices([device.id])
      devices.retry()
    } finally {
      setSigningOut(null)
    }
  }

  return (
    <Container className="max-w-[1120px] pt-6 pb-16 md:pt-8">
      <Breadcrumbs
        trail={[
          { label: 'My Vault', to: routes.myVault },
          { label: 'Profile', to: routes.profile },
          { label: 'Sign-in and security' },
        ]}
      />
      <h1 className="mt-4 font-serif text-[44px] leading-tight font-normal md:mt-2 md:text-4xl">
        Sign-in and security
      </h1>

      {newSignIn.data && (
        <WasThisYou
          signIn={newSignIn.data}
          devices={signedIn}
          onConfirmed={newSignIn.retry}
          onSignedOut={devices.retry}
          onChangePassword={() => go('password')}
        />
      )}

      <Locks
        emailVerified={emailVerified}
        twoStep={status}
        activity={events}
        onTurnOn={() => go('two-step')}
      />

      <div className="mt-6 grid gap-6 md:mt-4 md:grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)] md:items-start md:gap-4">
        <div className="space-y-6 md:space-y-4">
          <Panel
            title="Ways to sign in"
            intro="Your email and a password."
            className="p-0 md:p-0 [&>div:first-child]:p-5 md:[&>div:first-child]:p-4"
          >
            <Row icon={<MailIcon className="size-5" />}>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[17px] text-ink md:text-xs">Email and password</p>
                <Tag>{emailVerified ? 'Verified' : 'Not verified'}</Tag>
              </div>
              <p className="mt-1 text-[15px] text-muted md:text-[10px]">
                {profile.data?.email ?? user.email}
                {lastPasswordChange(events) &&
                  ` · password changed ${formatSince(lastPasswordChange(events) as string)}`}
              </p>
              <RowAction onClick={() => go('password')}>Change password</RowAction>
            </Row>
          </Panel>

          <TwoStepPanel
            status={status}
            onSetUp={() => go('two-step')}
            onTurnOff={() => go('two-step-off')}
            onNewCodes={() => go('new-recovery-codes')}
          />
        </div>

        <div className="space-y-6 md:space-y-4">
          <Panel
            title="Where you’re signed in"
            className="p-0 md:p-0 [&>div:first-child]:p-5 md:[&>div:first-child]:p-4"
          >
            <ul>
              {signedIn.map((device) => {
                const name = describeDevice(device.userAgent)
                return (
                  <li key={device.id}>
                    <Row
                      icon={
                        name.kind === 'phone' ? (
                          <PhoneIcon className="size-5" />
                        ) : (
                          <LaptopIcon className="size-5" />
                        )
                      }
                      aside={
                        device.current ? (
                          <Tag>This device</Tag>
                        ) : (
                          <button
                            type="button"
                            disabled={signingOut === device.id}
                            onClick={() => void signOutOne(device)}
                            aria-label={`Sign out ${name.label}`}
                            className="min-h-11 text-[17px] text-ink underline underline-offset-4 md:min-h-0 md:text-[10px]"
                          >
                            Sign out
                          </button>
                        )
                      }
                    >
                      <p className="text-[17px] text-ink md:text-xs">{name.label}</p>
                      <p className="mt-1 text-[15px] text-muted md:text-[10px]">
                        {device.current ? 'now' : `Signed in ${formatSince(device.since)}`}
                      </p>
                    </Row>
                  </li>
                )
              })}
            </ul>
            {signedIn.some((device) => !device.current) && (
              <div className="border-t border-line-gold p-5 md:p-3">
                <button
                  type="button"
                  onClick={() => go('sign-out-others')}
                  className={buttonStyles({
                    variant: 'outline',
                    size: 'lg',
                    className: 'w-full md:h-8 md:text-[11px] md:font-medium',
                  })}
                >
                  Sign out of other devices
                </button>
              </div>
            )}
          </Panel>

          <Panel
            title="Recent activity"
            className="p-0 md:p-0 [&>div:first-child]:p-5 md:[&>div:first-child]:p-4"
          >
            <ol className="mt-2">
              {events.slice(0, 8).map((entry) => (
                <li
                  key={`${entry.kind}-${entry.at}`}
                  className="flex gap-4 border-t border-line-gold px-5 py-3 text-[15px] md:px-4 md:py-2 md:text-[10px]"
                >
                  <time dateTime={entry.at} className="w-12 shrink-0 font-mono text-muted md:w-8">
                    {formatShortDay(entry.at)}
                  </time>
                  <span className="text-ink">{describeActivity(entry)}</span>
                </li>
              ))}
              {activity.status === 'success' && events.length === 0 && (
                <li className="border-t border-line-gold px-5 py-3 text-[15px] text-muted md:text-[10px]">
                  Nothing yet.
                </li>
              )}
            </ol>
          </Panel>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 md:mt-8 md:flex-row md:items-center md:justify-between">
        <h2 className="text-[22px] font-medium text-ink md:text-base">Your data</h2>
        <YourDataLinks />
      </div>

      {step === 'password' && (
        <ChangePasswordSheet
          devices={signedIn}
          onClose={() => go(null)}
          onDone={() => finish({ title: 'Password changed.' })}
        />
      )}
      {step === 'two-step' && (
        <ChooseTwoStepSheet onClose={() => go(null)} onContinue={() => go('two-step-scan')} />
      )}
      {step === 'two-step-scan' && (
        <ScanSheet
          onClose={() => go(null)}
          onBack={() => go('two-step')}
          onConfirmed={() => {
            refresh()
            go('recovery-codes')
          }}
        />
      )}
      {(step === 'recovery-codes' || step === 'new-recovery-codes') && (
        <RecoveryCodesSheet
          fresh={step === 'new-recovery-codes'}
          onClose={() => (step === 'recovery-codes' ? go('two-step-on') : go(null))}
          onFinish={() =>
            step === 'recovery-codes'
              ? go('two-step-on')
              : finish({ title: 'New recovery codes saved.', body: 'The old ones no longer work.' })
          }
        />
      )}
      {step === 'two-step-on' && (
        <TwoStepOnSheet
          addedAt={status.addedAt}
          onClose={() => go(null)}
          sellingTo={routes.becomeSeller}
        />
      )}
      {step === 'two-step-off' && (
        <TurnOffTwoStepSheet
          onClose={() => go(null)}
          onDone={() => finish({ title: 'Two-step is off.' })}
        />
      )}
      {step === 'sign-out-others' && (
        <SignOutOthersSheet
          devices={signedIn}
          onClose={() => go(null)}
          onDone={() => finish({ title: 'Signed out of your other devices.' })}
        />
      )}
    </Container>
  )
}

function Locks({
  emailVerified,
  twoStep,
  activity,
  onTurnOn,
}: {
  emailVerified: boolean
  twoStep: TwoStepStatus
  activity: readonly ActivityEntry[]
  onTurnOn: () => void
}) {
  const on = 1 + Number(emailVerified) + Number(twoStep.on)
  const passwordAt = lastPasswordChange(activity)
  // Read once when the panel opens: "Checked today, 8 Dec".
  const [today] = useState(() =>
    new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
  )
  const marks = [
    { label: 'Password', done: true, note: passwordAt ? formatShortDay(passwordAt) : '' },
    { label: 'Email verified', done: emailVerified, note: emailVerified ? '' : 'next' },
    {
      label: 'Two-step + recovery codes',
      done: twoStep.on,
      note:
        twoStep.on && twoStep.addedAt
          ? formatShortDay(twoStep.addedAt)
          : emailVerified
            ? 'next'
            : '',
    },
    { label: 'Ready to sell and bid', done: on === 3, note: on === 3 ? '' : 'after' },
  ]

  return (
    <section
      aria-labelledby="locks-title"
      className="mt-5 rounded-[6px] bg-sand p-5 md:mt-4 md:p-6"
    >
      <p className="text-[15px] tracking-[0.14em] text-muted uppercase md:text-[9px]">
        Your account · Checked today, {today}
      </p>
      <div className="mt-3 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="locks-title"
            className="font-serif text-[34px] leading-tight font-normal md:text-2xl"
          >
            {locksSentence(on)}
          </h2>
          <p className="mt-3 max-w-lg text-[17px] leading-relaxed text-muted md:mt-2 md:text-xs">
            {!emailVerified
              ? 'Verify your email from My Vault, then add two-step sign-in. Your account is then ready to sell, bid and change payout details.'
              : twoStep.on
                ? 'Your account is ready to sell, bid and change payout details. Keep your recovery codes somewhere safe.'
                : 'Add two-step sign-in and your account is ready to sell, bid and change payout details. About 2 minutes.'}
          </p>
        </div>
        {!emailVerified ? (
          <Link
            to={routes.myVault}
            className={buttonStyles({ size: 'lg', className: 'self-end md:h-9 md:text-xs' })}
          >
            Verify your email
          </Link>
        ) : twoStep.on ? (
          <Link
            to={routes.becomeSeller}
            className={buttonStyles({
              variant: 'outline',
              size: 'lg',
              className: 'self-start md:h-9 md:text-xs',
            })}
          >
            Set up selling
          </Link>
        ) : (
          <Button size="lg" onClick={onTurnOn} className="self-end md:h-9 md:text-xs">
            Turn on two-step
          </Button>
        )}
      </div>
      <ol aria-label="Locks" className="mt-6 grid grid-cols-4 border-t border-ink/10 pt-5 md:mt-5">
        {marks.map((mark, index) => (
          <li
            key={mark.label}
            className={cn(
              'relative text-[11px] md:text-[10px]',
              index > 0 && 'text-center',
              index === 3 && 'text-right',
            )}
          >
            <span className="block min-h-12 text-ink md:min-h-8">{mark.label}</span>
            <span
              aria-hidden
              className={cn(
                'mt-2 block h-px',
                mark.done ? 'bg-ink' : mark.note === 'next' ? 'bg-gold' : 'bg-ink/20',
              )}
            />
            <span
              aria-hidden
              className={cn(
                'absolute top-[3.15rem] size-2.5 rounded-full border md:top-[2.15rem]',
                index === 0 ? 'left-0' : index === 3 ? 'right-0' : 'left-1/2 -translate-x-1/2',
                mark.done
                  ? 'border-ink bg-ink'
                  : mark.note === 'next'
                    ? 'border-gold bg-gold'
                    : 'border-ink/40 bg-cream',
              )}
            />
            <span className="mt-3 block font-mono text-muted">
              <span className="sr-only">{mark.done ? 'On' : 'Not yet'} </span>
              {mark.note}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function TwoStepPanel({
  status,
  onSetUp,
  onTurnOff,
  onNewCodes,
}: {
  status: TwoStepStatus
  onSetUp: () => void
  onTurnOff: () => void
  onNewCodes: () => void
}) {
  return (
    <Panel
      title="Two-step sign-in"
      intro={
        status.on && status.addedAt
          ? `On since ${formatDay(status.addedAt)}`
          : 'A 6-digit code from your phone when you sign in on a new device.'
      }
      aside={<Tag>{status.on ? 'On' : 'Off'}</Tag>}
      {...(status.on
        ? { className: 'p-0 md:p-0 [&>div:first-child]:p-5 md:[&>div:first-child]:p-4' }
        : {})}
    >
      {status.on ? (
        <ul>
          <Row aside={<RowAction onClick={onTurnOff}>Turn off</RowAction>}>
            <p className="text-[17px] text-ink md:text-xs">Authenticator app</p>
            {status.addedAt && (
              <p className="mt-1 text-[15px] text-muted md:text-[10px]">
                Added {formatDay(status.addedAt)}
              </p>
            )}
          </Row>
          <Row aside={<RowAction onClick={onNewCodes}>Show new codes</RowAction>}>
            <p className="text-[17px] text-ink md:text-xs">Recovery codes</p>
            {status.recoveryCodes && (
              <p className="mt-1 text-[15px] text-muted md:text-[10px]">
                {status.recoveryCodes.total} saved · {status.recoveryCodes.unused} unused
              </p>
            )}
          </Row>
        </ul>
      ) : (
        <div className="mt-5 rounded-[4px] border-2 border-ink bg-sand p-5 md:mt-3 md:max-w-xs md:p-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[17px] text-ink md:text-[11px] md:font-medium">Authenticator app</p>
            <Tag>Recommended</Tag>
          </div>
          <p className="mt-2 text-[15px] text-muted md:mt-1 md:text-[10px]">
            Google Authenticator, 1Password or Authy. Works without signal.
          </p>
          <RowAction onClick={onSetUp}>Set up</RowAction>
        </div>
      )}
    </Panel>
  )
}

function Row({
  icon,
  aside,
  children,
}: {
  icon?: ReactNode
  aside?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="flex items-center gap-4 border-t border-line-gold px-5 py-4 md:px-4 md:py-3">
      {icon && (
        <span
          aria-hidden
          className="flex h-7 w-11 shrink-0 items-center justify-center rounded-[4px] bg-sand text-ink md:h-6 md:w-7"
        >
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">{children}</div>
      {aside}
    </div>
  )
}

function RowAction({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-1 inline-flex min-h-11 items-center text-[17px] text-ink underline underline-offset-4 md:mt-1 md:min-h-0 md:text-[10px]"
    >
      {children}
    </button>
  )
}
