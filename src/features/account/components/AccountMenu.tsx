import { Link, useLocation, useNavigate } from 'react-router'
import { routes } from '@/shared/config'
import { Avatar, Popover } from '@/shared/ui'
import { useSession } from '../model/useSession'
import { AccountChip } from './AccountChip'

const links = [
  { label: 'Your bag', to: routes.bag },
  { label: 'Track an order', to: routes.track },
]

interface AccountMenuProps {
  className?: string
}

/** Header account slot: "Sign in" for visitors; for members, a chip that opens the account menu. */
export function AccountMenu({
  className = 'text-micro text-ink hover:text-muted',
}: AccountMenuProps) {
  const { user, signOut } = useSession()
  const location = useLocation()
  const navigate = useNavigate()

  if (!user) {
    return (
      <Link
        to={routes.signIn}
        state={{ from: `${location.pathname}${location.search}` }}
        className={className}
      >
        Sign in
      </Link>
    )
  }

  return (
    <Popover
      label="Account"
      align="end"
      panelClassName="w-72"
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
            <span className="min-w-0">
              <span className="block font-serif text-lg text-ink">{user.name}</span>
              <span className="block truncate text-[10px] text-muted">{user.email}</span>
            </span>
          </div>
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
