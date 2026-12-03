import { cn } from '@/shared/lib/cn'
import { Avatar, ChevronDownIcon } from '@/shared/ui'
import type { SessionUser } from '../data/session.mock'

/** Member pill: avatar, name and current mode. Presentational; the menu supplies the button. */
export function AccountChip({ user, open = false }: { user: SessionUser; open?: boolean }) {
  return (
    <span className="flex items-center gap-2 rounded-full border border-line bg-white py-1 pr-3 pl-1 transition-colors hover:border-ink/30">
      <Avatar initials={user.initials} />
      <span className="text-left leading-tight">
        <span className="block text-[10px] text-ink">
          {user.needsProfile ? 'Account' : user.name}
        </span>
        <span className="block text-[9px] text-gold">{user.mode}</span>
      </span>
      <ChevronDownIcon
        className={cn('ml-1 size-3 text-muted transition-transform', open && 'rotate-180')}
      />
    </span>
  )
}
