import { formatDropLabel, useDrops } from '@/features/drops'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link, useLocation } from '@/shared/router'

/** The quick filters under the phone header (Figma 01/02 · mobile, "Chip rail"). */
export function ChipRail({ className }: { className?: string }) {
  const open = useDrops().schedule.open
  const { pathname, search } = useLocation()
  const here = `${pathname}${search}`
  const chips = [
    ...(open ? [{ label: formatDropLabel(open), to: `${routes.shop}#drop-pieces` }] : []),
    { label: 'Bags', to: `${routes.shop}?category=bags` },
    { label: 'Watches', to: `${routes.shop}?category=watches` },
    { label: 'Jewellery', to: `${routes.shop}?category=jewellery` },
    { label: 'Under $10,000', to: `${routes.shop}?price=under-10000` },
  ]
  return (
    <nav aria-label="Quick filters" className={cn('border-b border-line', className)}>
      <ul className="scrollbar-none flex h-[55px] items-center gap-2 overflow-x-auto px-4">
        {chips.map((chip) => {
          const active = here === chip.to
          return (
            <li key={chip.label} className="shrink-0">
              <Link
                to={chip.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-[34px] items-center rounded-full border px-[15px] text-[11px] tracking-[0.12em] whitespace-nowrap uppercase',
                  active ? 'border-ink bg-ink text-cream' : 'border-ink/70 text-ink',
                )}
              >
                {chip.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
