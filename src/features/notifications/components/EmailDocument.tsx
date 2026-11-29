import type { CSSProperties, ReactNode } from 'react'
import { paths, routes } from '@/shared/config'
import type { EmailContent, MessageAction } from '../types'

/**
 * Email layout, written for inboxes rather than browsers: tables for structure, inline styles
 * only, web-safe font fallbacks, and no classes or scripts. Rendered to a string by
 * `renderEmailHtml`; never mounted inside the app.
 */

/** Brand colours, mirrored from the design tokens (email clients can't read CSS variables). */
const color = {
  cream: '#f6f2eb',
  paper: '#fbf9f5',
  sand: '#e9e1d4',
  espresso: '#2c1712',
  gold: '#b08a55',
  ink: '#2a201c',
  muted: '#7d716a',
  line: '#e4ddd4',
} as const

const font = {
  serif: "'Cormorant Garamond', Georgia, 'Times New Roman', serif",
  sans: "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  mono: "'IBM Plex Mono', 'Courier New', monospace",
} as const

const WIDTH = 560

interface EmailDocumentProps {
  content: EmailContent
  /** Turns a site path into an absolute URL; inboxes have no base URL. */
  url: (path: string) => string
}

export function EmailDocument({ content, url }: EmailDocumentProps) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <title>{content.subject}</title>
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: color.cream }}>
        <Preheader text={content.preheader} />
        <Table style={{ backgroundColor: color.cream }}>
          <tr>
            <td align="center" style={{ padding: '32px 16px' }}>
              <Table width={WIDTH} style={{ maxWidth: WIDTH, backgroundColor: color.paper }}>
                <Header />
                <tr>
                  <td>
                    <img
                      src={url(content.image.src)}
                      alt={content.image.alt}
                      width={WIDTH}
                      style={{ display: 'block', width: '100%', height: 'auto', border: 0 }}
                    />
                  </td>
                </tr>
                <tr>
                  <td style={{ padding: '36px 40px 40px' }}>
                    <Eyebrow>{content.eyebrow}</Eyebrow>
                    <h1
                      style={{
                        margin: '12px 0 0',
                        fontFamily: font.serif,
                        fontSize: 32,
                        lineHeight: '38px',
                        fontWeight: 400,
                        color: color.ink,
                      }}
                    >
                      {content.title}
                    </h1>
                    <p style={{ ...text, margin: '16px 0 0' }}>{content.body}</p>
                    {content.details && (
                      <Details rows={content.details} total={content.totalRow ?? false} />
                    )}
                    <Actions actions={content.actions} url={url} />
                    {content.note && <p style={{ ...small, margin: '16px 0 0' }}>{content.note}</p>}
                  </td>
                </tr>
                <Footer url={url} />
              </Table>
            </td>
          </tr>
        </Table>
      </body>
    </html>
  )
}

const text: CSSProperties = {
  fontFamily: font.sans,
  fontSize: 14,
  lineHeight: '22px',
  color: color.ink,
}

const small: CSSProperties = {
  fontFamily: font.sans,
  fontSize: 12,
  lineHeight: '18px',
  color: color.muted,
}

/** A layout table with the attributes every client needs. */
function Table({
  children,
  width = '100%',
  style,
}: {
  children: ReactNode
  width?: number | string
  style?: CSSProperties
}) {
  return (
    <table
      role="presentation"
      width={width}
      cellPadding={0}
      cellSpacing={0}
      style={{ borderCollapse: 'collapse', ...style }}
    >
      <tbody>{children}</tbody>
    </table>
  )
}

/** Inbox preview text: present for the inbox list, invisible in the message. */
function Preheader({ text: preview }: { text: string }) {
  return (
    <div
      style={{
        display: 'none',
        maxHeight: 0,
        overflow: 'hidden',
        opacity: 0,
        fontSize: 1,
        lineHeight: '1px',
        color: color.cream,
      }}
    >
      {preview}
    </div>
  )
}

function Header() {
  return (
    <tr>
      <td align="center" style={{ padding: '24px 40px', backgroundColor: color.espresso }}>
        <Table width="auto">
          <tr>
            <td
              width={28}
              height={28}
              align="center"
              style={{
                border: `1px solid ${color.cream}`,
                fontFamily: font.serif,
                fontSize: 16,
                color: color.cream,
              }}
            >
              S
            </td>
            <td
              style={{
                paddingLeft: 12,
                fontFamily: font.serif,
                fontSize: 20,
                letterSpacing: '0.28em',
                color: color.cream,
              }}
            >
              SAMWAB
            </td>
          </tr>
        </Table>
      </td>
    </tr>
  )
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: font.mono,
        fontSize: 10,
        lineHeight: '14px',
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color: color.gold,
      }}
    >
      {children}
    </p>
  )
}

function Details({ rows, total }: { rows: NonNullable<EmailContent['details']>; total: boolean }) {
  return (
    <div style={{ marginTop: 24 }}>
      <Table>
        {rows.map((row, index) => {
          const isTotal = total && index === rows.length - 1
          const cell: CSSProperties = {
            padding: isTotal ? '14px 0 0' : '10px 0',
            borderTop: `1px solid ${isTotal ? color.ink : color.line}`,
            fontSize: isTotal ? 14 : 13,
            color: isTotal ? color.ink : color.muted,
          }
          return (
            <tr key={row.label}>
              <td style={{ ...cell, fontFamily: font.sans }}>{row.label}</td>
              <td
                align="right"
                style={{
                  ...cell,
                  fontFamily: font.mono,
                  color: color.ink,
                  fontSize: isTotal ? 18 : 13,
                }}
              >
                {row.value}
              </td>
            </tr>
          )
        })}
      </Table>
    </div>
  )
}

function Actions({
  actions,
  url,
}: {
  actions: readonly MessageAction[]
  url: (path: string) => string
}) {
  if (actions.length === 0) return null
  return (
    <div style={{ marginTop: 28 }}>
      <Table width="auto">
        <tr>
          {actions.map((action, index) => (
            <td key={action.label} style={{ paddingLeft: index === 0 ? 0 : 8 }}>
              <a
                href={url(action.href)}
                style={{
                  display: 'inline-block',
                  padding: '13px 24px',
                  border: `1px solid ${color.espresso}`,
                  backgroundColor: action.secondary ? 'transparent' : color.espresso,
                  color: action.secondary ? color.espresso : color.cream,
                  fontFamily: font.sans,
                  fontSize: 13,
                  lineHeight: '16px',
                  textDecoration: 'none',
                }}
              >
                {action.label}
              </a>
            </td>
          ))}
        </tr>
      </Table>
    </div>
  )
}

const footerLinks = [
  { label: 'Track an order', href: routes.track },
  { label: 'Returns', href: paths.trust('returns') },
  { label: 'Concierge on WhatsApp', href: routes.concierge },
] as const

function Footer({ url }: { url: (path: string) => string }) {
  return (
    <tr>
      <td style={{ padding: '24px 40px 28px', backgroundColor: color.sand }}>
        <p style={{ ...small, margin: 0, color: color.ink }}>
          {footerLinks.map((link, index) => (
            <span key={link.label}>
              {index > 0 && ' · '}
              <a href={url(link.href)} style={{ color: color.ink, textDecoration: 'underline' }}>
                {link.label}
              </a>
            </span>
          ))}
        </p>
        <p style={{ ...small, margin: '12px 0 0', fontSize: 11 }}>
          Passports only open on samwab.com. Samwab Luxury is not affiliated with any house whose
          pieces we sell.
        </p>
      </td>
    </tr>
  )
}
