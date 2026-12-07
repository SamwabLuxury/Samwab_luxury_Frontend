/** A call to action in an email or a WhatsApp reply button. */
export interface MessageAction {
  label: string
  /** Path on samwabluxury.com, e.g. "/track?order=…". Made absolute when rendered. */
  href: string
  /** Secondary actions render outlined. */
  secondary?: boolean
}

/** Everything an email says; the layout decides how it looks. */
export interface EmailContent {
  id: string
  /** Shown in the inbox list. */
  subject: string
  /** Hidden preview text shown after the subject in most inboxes. */
  preheader: string
  /** Hero photograph, path under /images. */
  image: { src: string; alt: string }
  eyebrow: string
  title: string
  body: string
  actions: readonly MessageAction[]
  /** Small print under the actions, e.g. who pays return shipping. */
  note?: string
  /** Label/value rows, e.g. what was paid. The last row can be emphasised as a total. */
  details?: readonly { label: string; value: string }[]
  totalRow?: boolean
}

/** A WhatsApp Business template message: image header, body, footer, reply buttons. */
export interface WhatsAppContent {
  id: string
  image: { src: string; alt: string }
  /** First line, in bold. */
  title: string
  body: string
  footer: string
  /** Shown in the conversation, e.g. "Today" or "18 Nov". */
  day: string
  time: string
  actions: readonly MessageAction[]
}
