import { Link, useParams } from '@/shared/router'
import { isApiError, useQuery } from '@/shared/api'
import { routes } from '@/shared/config'
import { buttonStyles, Eyebrow, Section } from '@/shared/ui'
import { confirmMailingList, unsubscribeMailingList } from '../api/mailingList'

interface MailingListLinkPageProps {
  action: 'confirm' | 'unsubscribe'
}

const copy = {
  confirm: {
    eyebrow: 'The list',
    working: 'Confirming your email…',
    done: (email: string) => `You’re on the list, ${email}.`,
    next: 'We’ll write before the doors of each drop open: list members get in 24 hours early.',
  },
  unsubscribe: {
    eyebrow: 'The list',
    working: 'Taking you off the list…',
    done: (email: string) => `${email} is off the list.`,
    next: 'You won’t get any more list emails. You can join again at any time.',
  },
} as const

/**
 * Where the mailing list's emailed links lead (/mailing-list/confirm/<token> and
 * /mailing-list/unsubscribe/<token>): sends the token to the API and says what happened.
 * Both calls may be repeated safely, so reloading the page is harmless.
 */
export function MailingListLinkPage({ action }: MailingListLinkPageProps) {
  const { token = '' } = useParams()
  const text = copy[action]
  const result = useQuery(`mailing-list:${action}:${token}`, () =>
    action === 'confirm' ? confirmMailingList(token) : unsubscribeMailingList(token),
  )
  const invalid = result.status === 'error' && isApiError(result.error, 'invalid_link')

  return (
    <Section>
      <div className="mx-auto max-w-md text-center">
        <Eyebrow>{text.eyebrow}</Eyebrow>
        {result.status === 'success' ? (
          <>
            <h1 className="mt-3 font-serif text-3xl font-normal">{text.done(result.data.email)}</h1>
            <p className="mt-3 text-xs text-muted">{text.next}</p>
            <Link to={routes.shop} className={buttonStyles({ size: 'sm', className: 'mt-6' })}>
              Browse the vault
            </Link>
          </>
        ) : result.status === 'error' ? (
          <>
            <h1 role="alert" className="mt-3 font-serif text-3xl font-normal">
              {isApiError(result.error) ? result.error.message : 'Something went wrong.'}
            </h1>
            {invalid ? (
              <Link
                to={routes.joinList}
                className={buttonStyles({ size: 'sm', className: 'mt-6' })}
              >
                Join again
              </Link>
            ) : (
              <button
                type="button"
                onClick={result.retry}
                className={buttonStyles({ size: 'sm', className: 'mt-6' })}
              >
                Try again
              </button>
            )}
          </>
        ) : (
          <p role="status" className="mt-3 font-serif text-2xl">
            {text.working}
          </p>
        )}
      </div>
    </Section>
  )
}
