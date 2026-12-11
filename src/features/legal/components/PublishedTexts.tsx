import type { ReactNode } from 'react'
import { paths } from '@/shared/config'
import { formatVaultLongDate } from '@/shared/lib/date'
import { Pill, TextLink } from '@/shared/ui'
import { useLegalDocuments } from '../model/legal'

interface PublishedTextsProps {
  /** Shown while nothing is published yet (the owners' wording isn't in). */
  fallback: ReactNode
}

/** The legal texts in force, each with its version, date and a link to read it in full. */
export function PublishedTexts({ fallback }: PublishedTextsProps) {
  const documents = useLegalDocuments()
  if (!documents.data || documents.data.length === 0) return <>{fallback}</>

  return (
    <ul className="divide-y divide-line border-y border-line">
      {documents.data.map((document) => (
        <li
          key={document.kind}
          className="grid items-center gap-2 py-4 md:grid-cols-[1fr_auto_auto] md:gap-8"
        >
          <span className="flex items-center gap-3">
            <span className="font-serif text-xl">{document.title}</span>
            {document.accepted === false && <Pill variant="pending">To accept</Pill>}
          </span>
          <span className="text-[10px] text-muted">
            Version {document.version} · {formatVaultLongDate(document.effective_at)}
          </span>
          <TextLink to={paths.legalDocument(document.kind)}>Read</TextLink>
        </li>
      ))}
    </ul>
  )
}
