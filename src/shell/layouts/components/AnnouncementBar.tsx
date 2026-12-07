import { Link } from '@/shared/router'
import { formatDropLabel, formatDropTime, useDrops } from '@/features/drops'
import { routes } from '@/shared/config'

export function AnnouncementBar() {
  const next = useDrops().schedule.upcoming
  return (
    <div className="bg-espresso text-micro text-cream/80">
      <p className="flex h-9 items-center justify-center gap-3 text-[13px] md:hidden">
        {next
          ? `${formatDropLabel(next)} opens ${formatDropTime(new Date(next.opensAt))}`
          : 'The vault is always open'}
        <Link
          to={routes.joinList}
          className="-my-3 py-3 text-gold-soft underline underline-offset-2"
        >
          Join
        </Link>
      </p>
      <ul className="mx-auto hidden h-8 max-w-[1440px] items-center text-center md:grid md:grid-cols-3 md:divide-x md:divide-cream/15">
        <li>
          {next
            ? `${formatDropLabel(next)} opens ${formatDropTime(new Date(next.opensAt))}`
            : 'The vault is always open'}
        </li>
        <li>
          List members get 24 hours early{' '}
          <Link
            to={routes.joinList}
            className="ml-2 text-gold-soft underline underline-offset-2 hover:text-white"
          >
            Join the list
          </Link>
        </li>
        <li>
          <Link to={routes.concierge} className="hover:text-white">
            Concierge on WhatsApp
          </Link>
        </li>
      </ul>
    </div>
  )
}
