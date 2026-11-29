import { useState } from 'react'
import { useParams } from 'react-router'
import { CustodyCard, getPieceRecord, GradeSeal, PassportCard } from '@/features/catalog'
import { paths, routes } from '@/shared/config'
import {
  buttonStyles,
  Card,
  DescriptionList,
  Eyebrow,
  Media,
  ProgressTrack,
  Section,
  TextLink,
} from '@/shared/ui'
import { DocumentViewer } from '../components/DocumentViewer'
import { findHolding, pieceDocuments, statusLabels } from '../data/holdings.mock'
import type { VaultDocument } from '../types'

/** One owned piece: order progress, passport, chain of custody and documents. */
export function VaultPieceRecordPage() {
  const { pieceId = '' } = useParams()
  const [viewing, setViewing] = useState<VaultDocument>()
  const holding = findHolding(pieceId)
  if (!holding) throw new Response('Not in your vault', { status: 404 })

  const { product, record } = holding
  const pieceRecord = getPieceRecord(product)

  return (
    <Section spacing="sm">
      <nav aria-label="Breadcrumb" className="text-[10px] text-muted">
        <TextLink to={routes.myVault} className="text-[10px] text-muted no-underline">
          My Vault
        </TextLink>{' '}
        / <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] lg:gap-12">
        <Media asset={product.image} priority className="aspect-square" />
        <div>
          <p className="font-mono text-[10px] text-muted uppercase">
            {product.designer} · Nº {product.passportNumber} · {product.year}
          </p>
          <h1 className="mt-2 flex items-center gap-4 font-serif text-4xl font-normal tracking-tight">
            {product.name}
            <GradeSeal grade={product.grade} />
          </h1>
          <p className="mt-3 flex items-center gap-2 text-sm text-ink">
            <span aria-hidden className="size-1.5 rounded-full bg-gold" />
            {record?.headline ?? statusLabels[holding.status]}
            <span className="text-[11px] text-muted">
              · {record?.headlineNote ?? holding.statusNote}
            </span>
          </p>

          {record && (
            <>
              <ProgressTrack steps={record.milestones} className="mt-5 border-b border-line pb-5" />
              <DescriptionList
                layout="stacked"
                dividers={false}
                className="mt-3"
                items={record.facts}
              />
            </>
          )}
          {!record && <p className="mt-4 text-[11px] text-ink/80">{holding.next.what}</p>}

          <div className="mt-5 flex flex-wrap items-center gap-5">
            <button
              type="button"
              className={buttonStyles({ variant: 'outline', size: 'sm', className: 'h-10 px-6' })}
            >
              {holding.action.label === 'Track it' ? 'Track the order' : holding.action.label}
            </button>
            {record?.orderId && (
              <TextLink to={paths.receipt(record.orderId)}>Receipt (PDF)</TextLink>
            )}
            <TextLink to={routes.concierge}>Ask the concierge</TextLink>
            {record && <TextLink to={paths.myVaultReturn(product.id)}>Send it back</TextLink>}
          </div>
        </div>
      </div>

      <div className="mt-10 grid items-start gap-6 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] lg:gap-12">
        <PassportCard product={product} passport={pieceRecord.passport} />
        <CustodyCard
          passportNumber={product.passportNumber}
          custody={pieceRecord.custody}
          fallbackImage={product.image}
          recordHref={paths.custodyRecord(product.id)}
        />
      </div>

      <Card tone="paper" className="mt-10 p-5">
        <Eyebrow tone="muted">Documents</Eyebrow>
        <ul className="mt-3 grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {pieceDocuments.map((document) => (
            <li key={document.id} className="text-[11px]">
              <button
                type="button"
                onClick={() => setViewing(document)}
                className="text-left text-ink underline-offset-4 hover:underline"
              >
                {document.title}
              </button>
              <p className="text-[10px] text-muted">{document.detail}</p>
            </li>
          ))}
        </ul>
      </Card>
      {viewing && (
        <DocumentViewer
          document={viewing}
          downloadTo={
            viewing.id === 'receipt' && record?.orderId ? paths.receipt(record.orderId) : undefined
          }
          onClose={() => setViewing(undefined)}
        />
      )}
    </Section>
  )
}
