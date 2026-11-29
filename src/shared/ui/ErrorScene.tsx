import type { ReactNode } from 'react'
import { Container } from './Container'
import { Media } from './Media'
import type { MediaAsset } from './mediaAsset'

interface ErrorSceneProps {
  image: MediaAsset
  /** The big gold word, e.g. "404", "Sorry.", "Sold.", "Abroad." */
  word: string
  title: string
  body?: ReactNode
  actions: ReactNode
  note?: ReactNode
}

/** Full-bleed photograph, dimmed, with one gold word: errors and dead ends. */
export function ErrorScene({ image, word, title, body, actions, note }: ErrorSceneProps) {
  return (
    <section className="relative isolate flex min-h-[520px] items-center overflow-hidden bg-espresso text-white">
      <Media asset={image} priority className="absolute inset-0 -z-10" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/65" />
      <Container className="py-20 text-center">
        <p className="font-serif text-7xl leading-none text-gold md:text-8xl">{word}</p>
        <h1 className="mt-4 font-serif text-2xl md:text-3xl">{title}</h1>
        {body && <p className="mx-auto mt-2 max-w-lg text-[11px] text-white/80">{body}</p>}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">{actions}</div>
        {note && <p className="mt-6 text-[10px] text-white/70">{note}</p>}
      </Container>
    </section>
  )
}
