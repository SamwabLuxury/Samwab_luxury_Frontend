import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { Eyebrow } from './Eyebrow'

interface SectionHeaderProps {
  title: string
  eyebrow?: string | undefined
  /** Content aligned to the right of the title, e.g. a count or a link. */
  aside?: ReactNode
  className?: string | undefined
}

export function SectionHeader({ title, eyebrow, aside, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div>
        {eyebrow && <Eyebrow className="mb-2">{eyebrow}</Eyebrow>}
        <h2 className="font-serif text-3xl font-normal tracking-tight md:text-4xl">{title}</h2>
      </div>
      {aside && <div className="text-xs text-muted">{aside}</div>}
    </div>
  )
}
