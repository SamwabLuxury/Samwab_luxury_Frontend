import { Link } from '@/shared/router'
import { formatDropLabel, formatDropTime, useDrops } from '@/features/drops'
import { routes } from '@/shared/config'

export function AnnouncementBar() {
  const next = useDrops().schedule.upcoming
  return (
    <div className="bg-espresso text-micro text-cream/80">
      <ul className="mx-auto grid h-8 max-w-[1440px] items-center text-center md:grid-cols-3 md:divide-x md:divide-cream/15">
        <li className="hidden md:block">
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
        <li className="hidden md:block">
          <Link to={routes.concierge} className="hover:text-white">
            Concierge on WhatsApp
          </Link>
        </li>
      </ul>
    </div>
  )
}
