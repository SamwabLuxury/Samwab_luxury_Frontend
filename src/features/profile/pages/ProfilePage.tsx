import type { ReactNode } from 'react'
import { Link } from '@/shared/router'
import { formatAddress, toPostalAddress, useAddressBook, useSession } from '@/features/account'
import { useBag } from '@/features/bag'
import { useMyPieces } from '@/features/my-vault'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { ArrowRightIcon, buttonStyles, CheckIcon, Container, Eyebrow } from '@/shared/ui'
import {
  Breadcrumbs,
  Detail,
  InitialsSeal,
  Panel,
  PanelLink,
  Tag,
} from '../components/ProfileParts'
import { formatDay, formatMonth, formatPhone } from '../lib/format'
import { lastPasswordChange } from '../lib/security'
import { useActivity, useHouses, useProfile } from '../model/useProfileData'

/** "Profile" (Figma 06 · Profile): who she is, how she uses Samwab, and how she signs in. */
export function ProfilePage() {
  const { user } = useSession()
  const profile = useProfile()
  const houses = useHouses()
  const activity = useActivity()
  const addressBook = useAddressBook()
  const { pieces } = useMyPieces()
  const { count: bagCount } = useBag()
  if (!user) return null

  const data = profile.data
  const name = data
    ? [data.firstName, data.lastName].filter(Boolean).join(' ') || user.name
    : user.name
  const inVault = pieces.filter((piece) => piece.where === 'in_vault').length
  const onTheirWay = new Set(
    pieces.filter((piece) => piece.where === 'with_courier').map((piece) => piece.orderId),
  ).size
  const billing = addressBook.addresses.find((address) => address.id === data?.billingAddressId)
  const houseName = new Map(houses.data?.map((house) => [house.slug, house.name]))
  const passwordChanged = activity.data ? lastPasswordChange(activity.data) : null

  return (
    <Container className="max-w-[848px] pt-6 pb-16 md:pt-8">
      <Breadcrumbs trail={[{ label: 'My Vault', to: routes.myVault }, { label: 'Profile' }]} />

      <section
        aria-labelledby="profile-name"
        className="mt-4 overflow-hidden rounded-[6px] bg-sand md:mt-3"
      >
        <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:gap-5">
          <InitialsSeal initials={user.initials} />
          <div className="flex-1">
            {data?.joinedAt && (
              <Eyebrow tone="muted" className="mb-1">
                Member since {formatMonth(data.joinedAt)}
              </Eyebrow>
            )}
            <h1
              id="profile-name"
              className="font-serif text-[44px] leading-tight font-normal md:text-3xl"
            >
              {name}
            </h1>
            <ul className="mt-3 flex flex-wrap gap-2 md:mt-2">
              {/* United States only (owners, 7 Dec 2026): no market to choose. */}
              <li>
                <Tag>United States · USD</Tag>
              </li>
              <li>
                <Tag>
                  {data?.emailVerified === false ? (
                    'Email not verified'
                  ) : (
                    <>
                      <CheckIcon aria-hidden className="mr-1 size-3.5 md:size-2.5" />
                      Email verified
                    </>
                  )}
                </Tag>
              </li>
              <li>
                <Tag>{user.mode}</Tag>
              </li>
            </ul>
          </div>
          <Link
            to={routes.profileEdit}
            className={buttonStyles({
              variant: 'outline',
              size: 'lg',
              className: 'self-start md:h-8 md:px-4 md:text-[11px] md:font-medium',
            })}
          >
            Edit profile
          </Link>
        </div>
        <dl className="grid border-t border-ink/10 md:grid-cols-3">
          <Stat value={inVault} label="In the vault" to={routes.myVault} />
          <Stat value={onTheirWay} label="Orders on their way" to={routes.myVault} />
        </dl>
      </section>

      <div className="mt-6 space-y-6 md:mt-3 md:space-y-3">
        <Panel title="Using Samwab as" intro="Switch any time from the account menu.">
          <ul className="mt-5 grid gap-3 md:mt-4 md:grid-cols-3">
            <RoleCard
              title="Buying"
              active={user.mode === 'Buying'}
              body={`Bag (${bagCount}) · ${onTheirWay} ${onTheirWay === 1 ? 'order' : 'orders'} on their way`}
              note="In use"
            />
            <RoleCard
              title="Selling"
              active={user.mode === 'Selling'}
              body={
                user.roles.selling.enabled ? user.roles.selling.summary : 'Sell a piece you own'
              }
              {...(user.roles.selling.enabled
                ? { note: 'Set up' }
                : { setUp: { to: routes.becomeSeller, label: 'Set up · about 8 min' } })}
            />
            <RoleCard
              title="Bidding"
              active={user.mode === 'Bidding'}
              body={
                user.roles.bidding.enabled
                  ? user.roles.bidding.summary
                  : 'Confirm a card and turn on two-step'
              }
              {...(user.roles.bidding.enabled
                ? { note: 'Set up' }
                : { setUp: { to: routes.becomeBidder, label: 'Set up · about 2 min' } })}
            />
          </ul>
        </Panel>

        <Panel
          title="About you"
          intro="Only you and the Samwab team see this. Sellers see your first name."
          aside={
            <PanelLink to={routes.profileEdit} label="Edit about you">
              Edit
            </PanelLink>
          }
        >
          <dl className="mt-5 grid md:mt-3 md:grid-cols-2 md:gap-x-6">
            <div>
              <Detail label="Name">{name}</Detail>
              <Detail label="Email">{data?.email ?? user.email}</Detail>
              <Detail label="WhatsApp">
                {data?.whatsapp ? formatPhone(data.whatsapp) : <Missing>Not added</Missing>}
              </Detail>
            </div>
            <div>
              <Detail label="Name on receipts">{data?.receiptName || name}</Detail>
              <Detail label="Billing address">
                {billing ? formatAddress(toPostalAddress(billing)) : <Missing>Not chosen</Missing>}
              </Detail>
              <Detail label="Market">United States · USD</Detail>
            </div>
          </dl>
        </Panel>

        <Panel
          id="houses"
          title="Houses you follow"
          intro="We tell you when these come in, before a drop opens to everyone."
          aside={
            <PanelLink to={routes.profileEdit} label="Edit houses you follow">
              Edit
            </PanelLink>
          }
        >
          <ul className="mt-5 flex flex-wrap items-center gap-2 md:mt-3">
            {(data?.followedHouses ?? []).map((slug) => (
              <li key={slug}>
                <Tag tone="sand">{houseName.get(slug) ?? slug}</Tag>
              </li>
            ))}
            <li>
              <Link
                to={`${routes.profileEdit}#houses`}
                className="inline-flex min-h-11 items-center px-1 text-[15px] text-ink underline underline-offset-4 md:min-h-0 md:text-[11px]"
              >
                + Add a house
              </Link>
            </li>
          </ul>
        </Panel>

        <Panel
          title="Sign-in and security"
          intro={
            passwordChanged
              ? `Password changed ${formatDay(passwordChanged)}`
              : 'Your email and password'
          }
          aside={
            <PanelLink to={routes.profileSecurity} label="Manage sign-in and security">
              Manage
            </PanelLink>
          }
        >
          <div className="mt-5 flex items-center justify-between gap-4 rounded-[4px] bg-sand p-5 md:mt-3 md:p-4">
            <div>
              <p className="text-[17px] text-ink md:text-xs md:font-medium">
                Two-step sign-in is {data?.twoStepOn ? 'on' : 'off'}
              </p>
              <p className="mt-1 text-[15px] text-muted md:text-[10px]">
                {data?.twoStepOn
                  ? 'A code from your phone when you sign in on a new device.'
                  : 'Optional for buying. You’ll need it before you sell or bid.'}
              </p>
            </div>
            {!data?.twoStepOn && (
              <Link
                to={`${routes.profileSecurity}?step=two-step`}
                className={buttonStyles({
                  variant: 'outline',
                  size: 'lg',
                  className: 'shrink-0 md:h-8 md:px-4 md:text-[11px] md:font-medium',
                })}
              >
                Turn on
              </Link>
            )}
          </div>
        </Panel>
      </div>

      <YourDataLinks className="mt-8 md:mt-5" />
    </Container>
  )
}

function Stat({ value, label, to }: { value: number; label: string; to: string }) {
  return (
    <div className="border-ink/10 px-5 py-4 not-first:border-t md:not-first:border-t-0 md:not-first:border-l">
      <dt className="sr-only">{label}</dt>
      <dd>
        <span className="block font-mono text-[34px] leading-none text-ink md:text-xl">
          {value}
        </span>
        <Link
          to={to}
          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[17px] text-muted hover:text-ink md:min-h-0 md:text-[10px]"
        >
          {label}
          <ArrowRightIcon aria-hidden className="size-3.5 md:size-2.5" />
        </Link>
      </dd>
    </div>
  )
}

interface RoleCardProps {
  title: string
  body: string
  active: boolean
  note?: string
  setUp?: { to: string; label: string }
}

function RoleCard({ title, body, active, note, setUp }: RoleCardProps) {
  return (
    <li
      className={cn(
        'rounded-[4px] border p-5 md:p-3',
        active ? 'border-ink bg-sand' : 'border-line-gold bg-cream',
      )}
    >
      <p className="text-[17px] text-ink md:text-[11px] md:font-medium">{title}</p>
      <p className="mt-2 text-[15px] text-muted md:mt-1 md:text-[10px]">{body}</p>
      {setUp ? (
        <Link
          to={setUp.to}
          className="mt-1 inline-flex min-h-11 items-center text-[15px] text-ink underline underline-offset-4 md:mt-1 md:min-h-0 md:text-[10px]"
        >
          {setUp.label}
        </Link>
      ) : (
        note && (
          <p className="mt-2 text-[15px] text-muted md:mt-1 md:text-[10px]">
            {active ? 'In use' : note}
          </p>
        )
      )}
    </li>
  )
}

function Missing({ children }: { children: ReactNode }) {
  return <span className="text-muted">{children}</span>
}

/**
 * "Download a copy of your data" and "Close my account": not automated yet (owners' questions
 * 11 and 12), so both open the concierge, who handles them by hand.
 */
export function YourDataLinks({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-wrap gap-x-10 gap-y-1', className)}>
      <li>
        <Link
          to={routes.concierge}
          className="inline-flex min-h-11 items-center text-[15px] text-ink underline underline-offset-4 md:min-h-0 md:text-[10px]"
        >
          Download a copy of your data
        </Link>
      </li>
      <li>
        <Link
          to={routes.concierge}
          className="inline-flex min-h-11 items-center text-[15px] text-muted underline underline-offset-4 md:min-h-0 md:text-[10px]"
        >
          Close my account
        </Link>
      </li>
    </ul>
  )
}
