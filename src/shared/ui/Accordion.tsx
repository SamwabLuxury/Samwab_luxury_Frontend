import { useId, useState, type ReactNode } from 'react'
import { cn } from '@/shared/lib/cn'
import { MinusIcon, PlusIcon } from './icons'

export interface AccordionItem {
  id: string
  title: string
  content: ReactNode
  /** Optional leading marker, e.g. an icon. */
  marker?: ReactNode
}

interface AccordionProps {
  items: readonly AccordionItem[]
  /** Item open on first render. Only one item is open at a time. */
  defaultOpenId?: string | undefined
  className?: string
}

export function Accordion({ items, defaultOpenId, className }: AccordionProps) {
  const baseId = useId()
  const [openId, setOpenId] = useState<string | undefined>(defaultOpenId)

  return (
    <ul className={cn('border-t border-line', className)}>
      {items.map((item) => {
        const isOpen = item.id === openId
        const panelId = `${baseId}-${item.id}`
        return (
          <li key={item.id} className="border-b border-line">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? undefined : item.id)}
                className="flex w-full items-center gap-3 py-3.5 text-left text-xs text-ink"
              >
                {item.marker}
                <span className="flex-1">{item.title}</span>
                {isOpen ? (
                  <MinusIcon className="size-3 text-muted" />
                ) : (
                  <PlusIcon className="size-3 text-muted" />
                )}
              </button>
            </h3>
            <div id={panelId} hidden={!isOpen} className="pb-4 pl-6 text-micro text-muted">
              {item.content}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
