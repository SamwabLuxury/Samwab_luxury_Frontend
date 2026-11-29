import type { ReactNode } from 'react'
import { Media, Pill, Section, type MediaAsset, type PillVariant } from '@/shared/ui'

interface PassportNoticeProps {
  number: string
  title: string
  intro: ReactNode
  pill?: { label: string; variant: PillVariant }
  image?: MediaAsset
  notes: readonly [{ title: string; body: string }, { title: string; body: string }]
  action: ReactNode
}

/** A passport check that isn't a clean match: not found, mismatched, closed or sold. */
export function PassportNotice({
  number,
  title,
  intro,
  pill,
  image,
  notes,
  action,
}: PassportNoticeProps) {
  return (
    <Section spacing="lg">
      <div className="mx-auto max-w-2xl text-center">
        {pill && <Pill variant={pill.variant}>{pill.label}</Pill>}
        <p className="mt-2 font-mono text-[10px] text-gold">Passport Nº {number}</p>
        {image && <Media asset={image} className="mx-auto mt-4 aspect-square w-32" />}
        <h2 className="mt-4 font-serif text-4xl leading-tight font-normal tracking-tight">
          {title}
        </h2>
        <p className="mt-3 text-xs text-muted">{intro}</p>
        <div className="mt-8 grid border-y border-line text-left sm:grid-cols-2 sm:divide-x sm:divide-line">
          {notes.map((note) => (
            <div key={note.title} className="py-4 sm:px-5 sm:first:pl-0">
              <h3 className="font-serif text-lg">{note.title}</h3>
              <p className="mt-1 text-[11px] text-muted">{note.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">{action}</div>
      </div>
    </Section>
  )
}
