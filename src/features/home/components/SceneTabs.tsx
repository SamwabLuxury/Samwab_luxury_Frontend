import { useEffect, useRef, type KeyboardEvent } from 'react'
import { cn } from '@/shared/lib/cn'

interface SceneTabsProps {
  /** Shared with the panels: panel ids are `${baseId}-${scene id}`. */
  baseId: string
  label: string
  scenes: readonly { id: string; label: string }[]
  index: number
  onChange: (index: number) => void
  /** No automatic changes at all. */
  still: boolean
  /** The timer waits while this is true. */
  held: boolean
  tone?: 'onDark' | 'onLight'
}

/** Tabs for a slideshow. The current tab's line fills up, and the next scene starts when it's full. */
export function SceneTabs({
  baseId,
  label,
  scenes,
  index,
  onChange,
  still,
  held,
  tone = 'onDark',
}: SceneTabsProps) {
  const tabsRef = useRef<HTMLDivElement>(null)
  const tabAt = (position: number) =>
    tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[position]

  // On phones the tabs scroll sideways; keep the current one in sight without moving the page.
  useEffect(() => {
    const tabs = tabsRef.current
    const tab = tabs?.querySelectorAll<HTMLElement>('[role="tab"]')[index]
    if (tabs && tab) tabs.scrollLeft = tab.offsetLeft - tabs.offsetLeft
  }, [index])

  function onKeyDown(event: KeyboardEvent) {
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!by) return
    event.preventDefault()
    const next = (index + by + scenes.length) % scenes.length
    onChange(next)
    tabAt(next)?.focus()
  }

  const dark = tone === 'onDark'
  return (
    <div
      ref={tabsRef}
      role="tablist"
      aria-label={label}
      className="scrollbar-none flex flex-1 gap-4 overflow-x-auto"
    >
      {scenes.map((scene, position) => {
        const active = position === index
        return (
          <button
            key={scene.id}
            id={`${baseId}-tab-${scene.id}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${baseId}-${scene.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(position)}
            onKeyDown={onKeyDown}
            className={cn(
              'min-w-24 flex-1 pt-2 text-left text-[10px] whitespace-nowrap transition-colors',
              dark && (active ? 'text-gold-soft' : 'text-white/60 hover:text-white'),
              !dark && (active ? 'text-ink' : 'text-muted hover:text-ink'),
            )}
          >
            <span
              aria-hidden
              className={cn('mb-1.5 block h-0.5', dark ? 'bg-white/20' : 'bg-ink/15')}
            >
              {active && (
                <span
                  className={cn(
                    'block h-full',
                    dark ? 'bg-gold-soft' : 'bg-gold',
                    !still && 'scene-timer',
                  )}
                  style={{ animationPlayState: held ? 'paused' : 'running' }}
                  onAnimationEnd={() => onChange((index + 1) % scenes.length)}
                />
              )}
            </span>
            {scene.label}
          </button>
        )
      })}
    </div>
  )
}
