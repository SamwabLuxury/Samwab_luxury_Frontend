import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router'
import { NotFoundPage } from '@/app/errors/NotFoundPage'
import { RouteErrorPage } from '@/app/errors/RouteErrorPage'
import { BidRoomLayout } from '@/app/layouts/BidRoomLayout'
import { FocusLayout, type FocusHandle } from '@/app/layouts/FocusLayout'
import { RootLayout } from '@/app/layouts/RootLayout'
import { SellingDeskLayout } from '@/app/layouts/SellingDeskLayout'
import { AccountPage, RequireRole, RequireSignIn, SignInPage } from '@/features/account'
import { BagPage } from '@/features/bag'
import { BidRoomPage } from '@/features/bidding'
import {
  CheckoutPage,
  OrderConfirmedPage,
  OrderTrackingPage,
  ReceiptPage,
} from '@/features/checkout'
import { HomePage } from '@/features/home'
import { LegalDocumentPage } from '@/features/legal'
import {
  BuyerVerifyPage,
  MyVaultPage,
  OrderReturnPage,
  ReturnPage,
  VaultPieceRecordPage,
} from '@/features/my-vault'
import { MailingListLinkPage } from '@/features/newsletter'
import { PiecePage } from '@/features/piece'
import { BecomeBidderPage, BecomeSellerPage } from '@/features/roles'
import {
  ConditionStep,
  DeclareStep,
  ListedStep,
  PhotographsStep,
  PieceStep,
  PriceStep,
  SellerDeskPage,
  SellFlowLayout,
} from '@/features/sell'
import { ShopPage } from '@/features/shop'
import {
  JoinListPage,
  JournalArticlePage,
  JournalIndexPage,
  StatusPage,
  TermsPage,
  VaultPage,
} from '@/features/site'
import { TrustPage } from '@/features/trust'
import { CustodyRecordPage, VerifyPage } from '@/features/verify'
import { env, routes } from '@/shared/config'

const errorElement = <RouteErrorPage />
const members = (page: ReactNode) => <RequireSignIn>{page}</RequireSignIn>

/**
 * Route tree, kept separate from the router instance so tests can mount it in memory.
 * Shells: the full site, a focused checkout shell, the selling desk, the bid room, and
 * standalone pages (sign-in, receipt).
 */
export const appRoutes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement,
    children: [
      {
        // Errors inside the site render within its header and footer.
        errorElement,
        children: [
          { path: routes.home, element: <HomePage /> },
          { path: routes.shop, element: <ShopPage /> },
          { path: routes.piece, element: <PiecePage /> },
          { path: routes.bag, element: <BagPage /> },
          { path: routes.vault, element: <VaultPage /> },
          { path: routes.verify, element: <VerifyPage /> },
          { path: routes.custodyRecord, element: <CustodyRecordPage /> },
          { path: routes.trust, element: <TrustPage /> },
          { path: routes.terms, element: <TermsPage /> },
          { path: routes.legalDocument, element: <LegalDocumentPage /> },
          { path: routes.journal, element: <JournalIndexPage /> },
          { path: routes.journalArticle, element: <JournalArticlePage /> },
          { path: routes.joinList, element: <JoinListPage /> },
          {
            path: routes.mailingListConfirm,
            element: <MailingListLinkPage action="confirm" />,
          },
          {
            path: routes.mailingListUnsubscribe,
            element: <MailingListLinkPage action="unsubscribe" />,
          },
          { path: routes.status, element: <StatusPage /> },
          { path: routes.track, element: <OrderTrackingPage /> },
          { path: routes.myVault, element: members(<MyVaultPage />) },
          { path: routes.account, element: members(<AccountPage />) },
          { path: routes.myVaultPiece, element: members(<VaultPieceRecordPage />) },
          { path: routes.myVaultVerify, element: members(<BuyerVerifyPage />) },
          { path: routes.myVaultReturn, element: members(<ReturnPage />) },
          { path: routes.orderReturn, element: members(<OrderReturnPage />) },
          { path: routes.becomeSeller, element: members(<BecomeSellerPage />) },
          { path: routes.becomeBidder, element: members(<BecomeBidderPage />) },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  {
    element: <FocusLayout />,
    errorElement,
    children: [
      {
        path: routes.checkout,
        handle: { back: { label: '← Back to bag', to: routes.bag } } satisfies FocusHandle,
        element: members(<CheckoutPage />),
      },
      {
        path: routes.order,
        handle: { back: { label: 'Continue shopping', to: routes.shop } } satisfies FocusHandle,
        element: <OrderConfirmedPage />,
      },
    ],
  },
  {
    path: routes.sell,
    element: (
      <RequireRole role="selling" setUpAt={routes.becomeSeller}>
        <SellingDeskLayout />
      </RequireRole>
    ),
    errorElement,
    children: [
      { index: true, element: <SellerDeskPage /> },
      {
        element: <SellFlowLayout />,
        children: [
          { path: 'piece', element: <PieceStep /> },
          { path: 'photographs', element: <PhotographsStep /> },
          { path: 'condition', element: <ConditionStep /> },
          { path: 'price', element: <PriceStep /> },
          { path: 'declare', element: <DeclareStep /> },
          { path: 'listed', element: <ListedStep /> },
        ],
      },
    ],
  },
  {
    path: routes.bidRoom,
    element: (
      <RequireRole role="bidding" setUpAt={routes.becomeBidder}>
        <BidRoomLayout />
      </RequireRole>
    ),
    errorElement,
    children: [{ index: true, element: <BidRoomPage /> }],
  },
  { path: routes.signIn, element: <SignInPage />, errorElement },
  { path: routes.receipt, element: <ReceiptPage />, errorElement },
  // Message previews ship only in development; the chunk (and react-dom/server) never reaches production.
  ...(env.isDev
    ? [
        {
          path: routes.devNotifications,
          errorElement,
          lazy: async () => {
            const { NotificationsPreviewPage } = await import('@/features/notifications')
            return { Component: NotificationsPreviewPage }
          },
        },
      ]
    : []),
]
