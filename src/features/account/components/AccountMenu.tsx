import { Link, useLocation, useNavigate } from '@/shared/router'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Avatar, Eyebrow, Popover, Seal } from '@/shared/ui'
import { accountLink } from '../auth/accountLink'
import type { AccountMode } from '../data/session.mock'
import { useSession } from '../model/useSession'
import { AccountChip } from './AccountChip'

interface AccountMenuProps {
  /** Activity line for the Buying row, e.g. "Bag (1) · 2 orders on their way". */
  buyingSummary: string
  className?: string
}

interface RoleRowProps {
  mode: AccountMode
  seal: string
  summary: string
  enabled: boolean
  inUse: boolean
  onSwitch: () => void
  setUpTo: string
}

function RoleRow({ mode, seal, summary, enabled, inUse, onSwitch, setUpTo }: RoleRowProps) {
  return (
    <li className={cn('flex items-center gap-3 px-4 py-3', inUse && 'bg-sand/70')}>
      <Seal
        caption={seal}
        dashed={!enabled}
        size="md"
        label={`${mode}${enabled ? '' : ', not set up'}`}
      />
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-base text-ink">{mode}</span>
        <span className="block text-[10px] text-muted">{summary}</span>
      </span>
      {inUse ? (
        <span className="text-[10px] text-gold">In use</span>
      ) : enabled ? (
        <button
          type="button"
          onClick={onSwitch}
          className="text-[10px] text-ink underline underline-offset-4"
        >
          Switch
        </button>
      ) : (
        <Link to={setUpTo} className="text-[10px] text-ink underline underline-offset-4">
          Set up
        </Link>
      )}
    </li>
  )
}

/** Header account slot: "Sign in" for visitors; for members, a chip that opens the account menu. */
export function AccountMenu({
  buyingSummary,
  className = 'text-micro text-ink hover:text-muted',
}: AccountMenuProps) {
  const { user, setMode, signOut } = useSession()
  const location = useLocation()
  const navigate = useNavigate()

  if (!user) {
    // Opens over the current page; she stays here once signed in.
    const signInLink = accountLink(`${location.pathname}${location.search}`, 'sign-in')
    return (
      <Link to={signInLink.to} state={signInLink.state} className={className}>
        Sign in
      </Link>
    )
  }

  const links = [
    { label: 'Your profile', to: routes.profile },
    { label: 'My Vault', to: routes.myVault },
    { label: 'Offers and messages', to: routes.messages },
    { label: 'Sign-in and security', to: routes.profileSecurity },
  ]

  return (
    <Popover
      label="Account"
      align="end"
      panelClassName="w-80"
      trigger={(props, open) => (
        <button type="button" aria-label={`Account menu for ${user.name}`} {...props}>
          <AccountChip user={user} open={open} />
        </button>
      )}
    >
      {(close) => (
        <div>
          <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <Avatar initials={user.initials} size="md" />
            <span className="font-serif text-lg text-ink">{user.name}</span>
          </div>

          <Eyebrow tone="muted" className="px-4 pt-3 pb-1">
            Using Samwab as
          </Eyebrow>
          <ul className="border-b border-line">
            <RoleRow
              mode="Buying"
              seal="Buyer"
              summary={buyingSummary}
              enabled
              inUse={user.mode === 'Buying'}
              onSwitch={() => setMode('Buying')}
              setUpTo={routes.account}
            />
            <RoleRow
              mode="Selling"
              seal="Seller"
              summary={user.roles.selling.summary}
              enabled={user.roles.selling.enabled}
              inUse={user.mode === 'Selling'}
              onSwitch={() => setMode('Selling')}
              setUpTo={routes.becomeSeller}
            />
            <RoleRow
              mode="Bidding"
              seal="Bidder"
              summary={user.roles.bidding.summary}
              enabled={user.roles.bidding.enabled}
              inUse={user.mode === 'Bidding'}
              onSwitch={() => setMode('Bidding')}
              setUpTo={routes.becomeBidder}
            />
          </ul>

          <ul className="py-1.5 text-xs">
            {links.map((link) => (
              <li key={link.label}>
                <Link
                  to={link.to}
                  onClick={close}
                  className="block px-4 py-1.5 text-ink hover:bg-cream"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={() => {
                  close()
                  signOut()
                  navigate(routes.home)
                }}
                className="block w-full px-4 py-1.5 text-left text-ink hover:bg-cream"
              >
                Sign out
              </button>
            </li>
          </ul>
        </div>
      )}
    </Popover>
  )
}
