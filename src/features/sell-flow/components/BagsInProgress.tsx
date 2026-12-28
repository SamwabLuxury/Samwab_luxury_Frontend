import { useSession } from '@/features/account'
import { useQuery } from '@/shared/api'
import { paths } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import { Link } from '@/shared/router'
import type { ReactNode } from 'react'
import type { Submission, SubmissionStatus } from '../api/sellApi'
import { bagName } from '../lib/steps'
import { sellService } from '../model/service'

/** Where each bag stands, in her words, and what the link beside it does. */
const STANDING: Record<SubmissionStatus, { words: string; action: string } | null> = {
  draft: { words: 'Draft · photos and details', action: 'Continue' },
  retake_needed: { words: 'A photo to take again', action: 'Continue' },
  more_photos_needed: { words: 'More photos needed', action: 'Continue' },
  checking: { words: 'Being checked', action: 'See progress' },
  in_review: { words: 'With a specialist', action: 'See progress' },
  accepted: { words: 'Passed · set your price', action: 'Continue' },
  declined: { words: 'Not accepted', action: 'See why' },
  listed: null,
  withdrawn: null,
}

/** E77/E78: listed, but held while we check her price; buyers can't see it yet. */
const HELD = { words: 'Listed · we’re checking your price', action: 'See it' }

const standingOf = (each: Submission) =>
  each.status === 'listed' && each.listing_held ? HELD : STANDING[each.status]

/**
 * Her bags in progress: every bag she started in the sell flow and hasn't listed yet (or listed
 * but held for a price check), newest first, each opening where she left it. Nothing shows until
 * she has one. On the selling desk (at the top since F43) and in My Vault (F43: the ML engineer
 * looked for her bag there, 27 Dec).
 */
export function BagsInProgress({
  className,
  title = 'Bags in progress',
  id = 'in-progress',
  footer,
}: {
  className?: string
  title?: string
  id?: string
  footer?: ReactNode
}) {
  const { user } = useSession()
  const mine = useQuery(user ? `sell-mine:${user.email}` : null, (signal) =>
    sellService.mine(signal),
  )
  const open = (mine.data ?? []).filter((each: Submission) => standingOf(each) !== null)
  if (open.length === 0) return null
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('mt-8 scroll-mt-28', className)}>
      <h2 id={`${id}-title`} className="font-serif text-[22px] text-ink">
        {title}
      </h2>
      <ul className="mt-3 border-t border-ink/40">
        {open.map((each) => {
          const standing = standingOf(each)
          if (!standing) return null
          return (
            <li
              key={each.id}
              className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line py-3"
            >
              <span>
                <span className="block text-[15px] text-ink md:text-[14px]">{bagName(each)}</span>
                <span className="mt-0.5 block text-[13px] text-ink/70 md:text-[12px]">
                  {standing.words}
                </span>
              </span>
              <Link
                to={paths.sellBag(each.id)}
                aria-label={`${standing.action}: ${bagName(each)}`}
                className="inline-flex min-h-11 items-center text-[14px] text-ink underline underline-offset-4 hover:text-muted"
              >
                {standing.action}
              </Link>
            </li>
          )
        })}
      </ul>
      {footer}
    </section>
  )
}
