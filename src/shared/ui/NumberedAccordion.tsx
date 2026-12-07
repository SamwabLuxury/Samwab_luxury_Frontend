import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { MinusIcon, PlusIcon } from './icons'

export interface NumberedAccordionItem {
  id: string
  title: string
  content: ReactNode
}

interface NumberedAccordionProps {
  items: readonly NumberedAccordionItem[]
  /** Item open on first render. Only one item is open at a time. */
  defaultOpenId?: string | undefined
  /** `light` on cream (Our promise); `dark` on espresso (the phone footer). */
  tone?: 'light' | 'dark'
  /** The heading level of each row, to fit the page's outline. */
  headingLevel?: 'h2' | 'h3'
  className?: string
}

const tones = {
  light: {
    list: 'border-line-gold',
    row: 'min-h-[59px] text-[15px] text-ink',
    number: 'text-gold-deep',
    icon: 'text-ink/70',
    panel: 'text-[15px] leading-relaxed text-muted',
  },
  dark: {
    list: 'border-cream/80',
    row: 'min-h-[57px] text-xl text-cream',
    number: 'text-gold',
    icon: 'text-cream',
    panel: 'text-sm leading-relaxed text-cream/75',
  },
} as const

/** Rows numbered 01, 02… that open one at a time (Figma 01/02 · mobile: Our promise, footer). */
export function NumberedAccordion({
  items,
  defaultOpenId,
  tone = 'light',
  headingLevel: Heading = 'h3',
  className,
}: NumberedAccordionProps) {
  const baseId = useId()
  const [openId, setOpenId] = useState<string | undefined>(defaultOpenId)
  const style = tones[tone]

  return (
    <ul className={cn('border-t', style.list, className)}>
      {items.map((item, index) => {
        const isOpen = item.id === openId
        const panelId = `${baseId}-${item.id}`
        return (
          <li key={item.id} className={cn('border-b', style.list)}>
            <Heading>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? undefined : item.id)}
                className={cn('flex w-full items-center gap-4 py-3 text-left', style.row)}
              >
                <span aria-hidden className={cn('w-5 font-mono text-[13px]', style.number)}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="flex-1">{item.title}</span>
                {isOpen ? (
                  <MinusIcon aria-hidden className={cn('size-4', style.icon)} />
                ) : (
                  <PlusIcon aria-hidden className={cn('size-4', style.icon)} />
                )}
              </button>
            </Heading>
            <div id={panelId} hidden={!isOpen} className={cn('pb-5', style.panel)}>
              {item.content}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
