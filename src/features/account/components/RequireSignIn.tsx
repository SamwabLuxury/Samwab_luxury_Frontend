import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from '@/shared/router'
import { buttonStyles, Container, Eyebrow } from '@/shared/ui'
import { ACCOUNT_PARAM, accountLink, withoutAccountParam } from '../auth/accountLink'
import { AccountModal } from '../auth/AccountModal'
import { useHasAccountModal } from '../auth/accountModalHost'
import { AccountToastHost } from '../auth/AccountToast'
import { routes } from '@/shared/config'
import { useSession } from '../model/useSession'

interface RequireSignInProps {
  children: ReactNode
  /**
   * What a signed-out visitor sees instead, with no Sign in dialog opening by itself (the lead,
   * 8 Dec: the Vault tab should show what the vault is, not a sign-in prompt).
   */
  preview?: ReactNode
}

/**
 * Members see the children. A visitor stays on the page she opened. With a `preview`, she sees it
 * and signs in only if she taps to. Without one, the Sign in dialog opens over the page once, and
 * if she closes it she sees why the page is empty, with Sign in and Create an account.
 * Before 8 Dec 2026 she was sent to the home page with the dialog open, so tapping Vault (phone tab
 * bar) or Sell (menu) dropped her somewhere else and closing it left her there (found live).
 */
export function RequireSignIn({ children, preview }: RequireSignInProps) {
  const { user, status } = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  // The page the dialog last opened by itself for: once per page, never again after closing.
  const askedFor = useRef<string | null>(null)
  const here = withoutAccountParam(location.pathname, location.search)
  const dialogOpen = new URLSearchParams(location.search).has(ACCOUNT_PARAM)
  const signedOut = !user && status !== 'restoring'
  const asksBySelf = preview === undefined

  useEffect(() => {
    if (!asksBySelf || !signedOut || askedFor.current === location.pathname) return
    askedFor.current = location.pathname
    if (dialogOpen) return
    const link = accountLink(here, 'sign-in', { from: here })
    navigate(link.to, { replace: true, state: link.state, preventScrollReset: true })
  }, [asksBySelf, signedOut, dialogOpen, here, location.pathname, navigate])

  // Don't ask a member to sign in while their existing login is still being checked.
  if (!user && status === 'restoring') {
    return <div aria-busy="true" className="min-h-[60vh]" />
  }
  if (!user && !asksBySelf) {
    return (
      <>
        {preview}
        <OwnAccountModal />
      </>
    )
  }
  if (!user) return <MembersOnly here={here} />
  return children
}

/** Checkout and the selling desk have no Sign in dialog of their own: bring one. */
function OwnAccountModal() {
  const hosted = useHasAccountModal()
  if (hosted) return null
  return (
    <>
      <AccountModal />
      <AccountToastHost />
    </>
  )
}

function MembersOnly({ here }: { here: string }) {
  const signIn = accountLink(here, 'sign-in', { from: here })
  const join = accountLink(here, 'join', { from: here })
  return (
    <Container className="flex min-h-[60vh] max-w-[560px] flex-col items-center justify-center py-16 text-center">
      <Eyebrow tone="muted">Members</Eyebrow>
      <h1 className="mt-3 font-serif text-[36px] leading-tight font-normal text-ink md:text-4xl">
        Sign in to continue
      </h1>
      <p className="mt-3 text-[15px] text-muted md:text-sm">
        This page is for members. Sign in or create an account, and you’ll come straight back here.
      </p>
      <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          to={signIn.to}
          state={signIn.state}
          preventScrollReset
          className={buttonStyles({ size: 'lg', className: 'sm:px-8' })}
        >
          Sign in
        </Link>
        <Link
          to={join.to}
          state={join.state}
          preventScrollReset
          className={buttonStyles({ variant: 'outline', size: 'lg', className: 'sm:px-8' })}
        >
          Create an account
        </Link>
      </div>
      <Link to={routes.shop} className="mt-6 text-[13px] text-muted underline underline-offset-4">
        Back to the shop
      </Link>
      <OwnAccountModal />
    </Container>
  )
}
