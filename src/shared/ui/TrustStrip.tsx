import { Container } from './Container'

/** Thin strip of reassurance points under a hero. */
export function TrustStrip({ points }: { points: readonly string[] }) {
  return (
    <div className="border-b border-line">
      <Container>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 py-3 text-micro text-muted">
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
