import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { EmailDocument } from '../components/EmailDocument'
import type { EmailContent } from '../types'

export interface RenderEmailOptions {
  /** Origin links and images point to, e.g. "https://samwabluxury.com". */
  baseUrl: string
}

/** Resolves a site path (or query, or full URL) against the base URL. */
export function absoluteUrl(path: string, baseUrl: string): string {
  return new URL(path, baseUrl).toString()
}

/**
 * Renders an email to a complete HTML document, ready for any sending service.
 * Plain text and subject travel separately: `content.subject`, and `content.body` as a fallback.
 */
export function renderEmailHtml(content: EmailContent, { baseUrl }: RenderEmailOptions): string {
  const markup = renderToStaticMarkup(
    createElement(EmailDocument, { content, url: (path) => absoluteUrl(path, baseUrl) }),
  )
  return `<!DOCTYPE html>${markup}`
}
