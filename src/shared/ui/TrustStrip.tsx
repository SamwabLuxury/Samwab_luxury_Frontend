import { cn } from '@/shared/lib/cn'
import { Container } from './Container'

/** Thin strip of reassurance points under a hero. */
export function TrustStrip({
  points,
  className,
}: {
  points: readonly string[]
  className?: string
}) {
  return (
    <div className={cn('border-b border-line', className)}>
      <Container>
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 text-xs text-muted md:justify-center md:gap-x-8 md:text-micro">
          {points.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <span aria-hidden className="size-1 rounded-full bg-gold" />
              {point}
            </li>
          ))}
        </ul>
      </Container>
    </div>
  )
}
