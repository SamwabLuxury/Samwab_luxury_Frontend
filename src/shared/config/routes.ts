/** Every route path in the app. Link with these constants, never with string literals. */
export const routes = {
  home: '/',
  shop: '/shop',
  piece: '/piece/:pieceId',
  sell: '/sell',
  vault: '/vault',
  verify: '/verify',
  journal: '/journal',
  journalArticle: '/journal/:slug',
  terms: '/terms',
  /** One legal text in force (terms_of_service, privacy_policy, returns_policy…). */
  legalDocument: '/terms/:kind',
  joinList: '/list',
  /** Where the mailing list's emailed links lead; the page sends the token to the API. */
  mailingListConfirm: '/mailing-list/confirm/:token',
  mailingListUnsubscribe: '/mailing-list/unsubscribe/:token',
  status: '/status',
  becomeSeller: '/become-seller',
  /** Selling explained, for everyone; /sell sends signed-out visitors here (F15). */
  sellWithUs: '/sell-with-us',
  becomeBidder: '/become-bidder',
  bidRoom: '/bid',
  signIn: '/sign-in',
  bag: '/bag',
  checkout: '/checkout',
  order: '/orders/:orderId',
  receipt: '/orders/:orderId/receipt',
  /** Ask for a return, within 12 hours of delivery. */
  orderReturn: '/orders/:orderId/return',
  /** Book her own courier, then see the hand-over (Figma 08b). */
  orderCourier: '/orders/:orderId/courier',
  myVault: '/my-vault',
  /** Figma 06/07: her profile, editing it, and sign-in and security (with ?step=…). */
  profile: '/my-vault/profile',
  profileEdit: '/my-vault/profile/edit',
  profileSecurity: '/my-vault/profile/security',
  myVaultPiece: '/my-vault/:pieceId',
  myVaultVerify: '/my-vault/:pieceId/verify',
  myVaultReturn: '/my-vault/:pieceId/return',
  custodyRecord: '/verify/:pieceId',
  track: '/track',
  trust: '/trust/:topic',
  account: '/account',
  settings: '/settings',
  /** Development only: previews of every email and WhatsApp message. */
  devNotifications: '/dev/notifications',
  /** Opens the concierge drawer over the current page. */
  concierge: '?concierge=open',
  /** Opens "Join Samwab" over the current page. */
  join: '?account=join',
} as const

export type AppRoute = (typeof routes)[keyof typeof routes]

/** Builders for routes with parameters, so ids are always encoded the same way. */
export const paths = {
  piece: (pieceId: string) => `/piece/${encodeURIComponent(pieceId)}`,
  order: (orderId: string) => `/orders/${encodeURIComponent(orderId)}`,
  receipt: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/receipt`,
  orderReturn: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/return`,
  orderCourier: (orderId: string) => `/orders/${encodeURIComponent(orderId)}/courier`,
  myVaultPiece: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}`,
  myVaultVerify: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}/verify`,
  myVaultReturn: (pieceId: string) => `/my-vault/${encodeURIComponent(pieceId)}/return`,
  custodyRecord: (pieceId: string) => `/verify/${encodeURIComponent(pieceId)}`,
  journalArticle: (slug: string) => `/journal/${encodeURIComponent(slug)}`,
  legalDocument: (kind: string) => `/terms/${encodeURIComponent(kind)}`,
  trust: (topic: string) => `/trust/${encodeURIComponent(topic)}`,
  sellStep: (step: string) => `/sell/${encodeURIComponent(step)}`,
  track: (orderId: string, email: string) =>
    `/track?${new URLSearchParams({ order: orderId, email }).toString()}`,
} as const
