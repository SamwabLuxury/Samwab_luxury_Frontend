import { Link } from '@/shared/router'
import { Modal, TextButton, textLinkStyles } from '@/shared/ui'
import type { VaultDocument } from '../types'

interface DocumentViewerProps {
  document: VaultDocument
  /** Where "Download" leads, when the document can be opened in full (e.g. the receipt). */
  downloadTo?: string | undefined
  onClose: () => void
}

/** Preview of a piece's document, with download and share. */
export function DocumentViewer({ document, downloadTo, onClose }: DocumentViewerProps) {
  return (
    <Modal title={document.title} subtitle={document.detail} onClose={onClose}>
      <div className="flex aspect-[4/3] items-center justify-center bg-sand text-[11px] text-muted">
        Document preview
      </div>
      <div className="mt-4 flex gap-5">
        {downloadTo ? (
          <Link to={downloadTo} className={textLinkStyles()}>
            Download
          </Link>
        ) : (
          <TextButton disabled>Download</TextButton>
        )}
        <TextButton
          onClick={() => {
            void navigator.clipboard?.writeText(window.location.href)
          }}
        >
          Share
        </TextButton>
      </div>
    </Modal>
  )
}
