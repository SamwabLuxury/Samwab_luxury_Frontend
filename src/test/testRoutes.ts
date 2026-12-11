/** The site's addresses for tests: the same screens and frames as src/app. */
import type { ComponentType } from 'react'
import { NotificationsPreviewPage } from '@/features/notifications'
import { routes } from '@/shared/config'
import * as screens from '@/shell/screens'

export type Frame = 'site' | 'focus' | 'bare' | 'sell' | 'sellFlow' | 'bid'

export interface ScreenRoute {
  path: string
  frame: Frame
  Screen: ComponentType
}

export interface RedirectRoute {
  path: string
  redirect: (params: Record<string, string>) => string
}

export const testRoutes: readonly (ScreenRoute | RedirectRoute)[] = [
  { path: routes.home, frame: 'site', Screen: screens.HomeScreen },
  { path: routes.shop, frame: 'site', Screen: screens.ShopScreen },
  { path: routes.piece, frame: 'site', Screen: screens.PieceScreen },
  { path: routes.bag, frame: 'site', Screen: screens.BagScreen },
  { path: routes.vault, frame: 'site', Screen: screens.VaultScreen },
  { path: routes.verify, frame: 'site', Screen: screens.VerifyScreen },
  { path: routes.custodyRecord, frame: 'site', Screen: screens.CustodyRecordScreen },
  { path: routes.trust, frame: 'site', Screen: screens.TrustScreen },
  { path: routes.terms, frame: 'site', Screen: screens.TermsScreen },
  { path: routes.legalDocument, frame: 'site', Screen: screens.LegalDocumentScreen },
  { path: routes.journal, frame: 'site', Screen: screens.JournalIndexScreen },
  { path: routes.journalArticle, frame: 'site', Screen: screens.JournalArticleScreen },
  { path: routes.joinList, frame: 'site', Screen: screens.JoinListScreen },
  { path: routes.mailingListConfirm, frame: 'site', Screen: screens.MailingListConfirmScreen },
  {
    path: routes.mailingListUnsubscribe,
    frame: 'site',
    Screen: screens.MailingListUnsubscribeScreen,
  },
  { path: routes.status, frame: 'site', Screen: screens.StatusScreen },
  { path: routes.track, frame: 'site', Screen: screens.TrackScreen },
  { path: routes.myVault, frame: 'site', Screen: screens.MyVaultScreen },
  { path: routes.profile, frame: 'site', Screen: screens.ProfileScreen },
  { path: routes.profileEdit, frame: 'site', Screen: screens.EditProfileScreen },
  { path: routes.profileSecurity, frame: 'site', Screen: screens.SecurityScreen },
  { path: routes.account, frame: 'site', Screen: screens.AccountScreen },
  { path: routes.myVaultPiece, frame: 'site', Screen: screens.MyVaultPieceScreen },
  { path: routes.myVaultVerify, frame: 'site', Screen: screens.MyVaultVerifyScreen },
  { path: routes.myVaultReturn, frame: 'site', Screen: screens.MyVaultReturnScreen },
  { path: routes.orderReturn, frame: 'site', Screen: screens.OrderReturnScreen },
  { path: routes.orderCourier, frame: 'site', Screen: screens.OrderCourierScreen },
  { path: routes.becomeSeller, frame: 'site', Screen: screens.BecomeSellerScreen },
  { path: routes.sellWithUs, frame: 'site', Screen: screens.SellWithUsScreen },
  { path: routes.becomeBidder, frame: 'site', Screen: screens.BecomeBidderScreen },
  { path: routes.checkout, frame: 'focus', Screen: screens.CheckoutScreen },
  { path: routes.order, frame: 'focus', Screen: screens.OrderScreen },
  { path: routes.signIn, frame: 'bare', Screen: screens.SignInScreen },
  { path: routes.receipt, frame: 'bare', Screen: screens.ReceiptScreen },
  { path: routes.sell, frame: 'sell', Screen: screens.SellerDeskScreen },
  { path: '/sell/piece', frame: 'sellFlow', Screen: screens.SellPieceScreen },
  { path: '/sell/photographs', frame: 'sellFlow', Screen: screens.SellPhotographsScreen },
  { path: '/sell/condition', frame: 'sellFlow', Screen: screens.SellConditionScreen },
  { path: '/sell/price', frame: 'sellFlow', Screen: screens.SellPriceScreen },
  { path: '/sell/declare', frame: 'sellFlow', Screen: screens.SellDeclareScreen },
  { path: '/sell/listed', frame: 'sellFlow', Screen: screens.SellListedScreen },
  { path: routes.bidRoom, frame: 'bid', Screen: screens.BidRoomScreen },
  // Development only on the site (src/app/dev/notifications); always available in tests.
  { path: routes.devNotifications, frame: 'bare', Screen: NotificationsPreviewPage },
  { path: '/account/orders/:orderId', redirect: (p) => `/orders/${p.orderId ?? ''}` },
  { path: '/drops/:number', redirect: () => routes.home },
  { path: routes.settings, redirect: () => routes.profileSecurity },
]

function match(pattern: string, pathname: string): Record<string, string> | null {
  const want = pattern.split('/').filter(Boolean)
  const have = pathname.split('/').filter(Boolean)
  if (want.length !== have.length) return null
  const params: Record<string, string> = {}
  for (const [i, part] of want.entries()) {
    const value = have[i] as string
    if (part.startsWith(':')) params[part.slice(1)] = decodeURIComponent(value)
    else if (part !== value) return null
  }
  return params
}

export function findRoute(pathname: string) {
  for (const route of testRoutes) {
    const params = match(route.path, pathname)
    if (params) return { route, params }
  }
  return null
}
