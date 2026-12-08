import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from '@/shared/router'
import {
  formatAddress,
  toPostalAddress,
  useAddressBook,
  useSession,
  type AccountToast,
} from '@/features/account'
import { isApiError } from '@/shared/api'
import { routes } from '@/shared/config'
import { cn } from '@/shared/lib/cn'
import {
  Button,
  CheckIcon,
  CodeInput,
  Container,
  Field,
  SelectInput,
  TextButton,
  TextInput,
} from '@/shared/ui'
import { Breadcrumbs, InitialsSeal } from '../components/ProfileParts'
import { formatPhone, normalisePhone } from '../lib/format'
import { profileService } from '../model/profileService'
import type { ProfileData, ProfilePatch } from '../model/types'
import { useHouses, useProfile } from '../model/useProfileData'

interface Draft {
  firstName: string
  lastName: string
  email: string
  whatsapp: string
  receiptName: string
  billingAddressId: string
  houses: readonly string[]
}

type DraftField = keyof Draft

const WHATSAPP = /^\+[1-9]\d{6,14}$/

function draftFrom(profile: ProfileData): Draft {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    whatsapp: profile.whatsapp ? formatPhone(profile.whatsapp) : '',
    receiptName: profile.receiptName,
    billingAddressId: profile.billingAddressId ?? '',
    houses: [...profile.followedHouses].sort(),
  }
}

const sameHouses = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && [...a].sort().every((slug, index) => slug === [...b].sort()[index])

function changedFields(draft: Draft, saved: Draft): DraftField[] {
  return (Object.keys(draft) as DraftField[]).filter((field) =>
    field === 'houses'
      ? !sameHouses(draft.houses, saved.houses)
      : field === 'whatsapp'
        ? normalisePhone(draft.whatsapp) !== normalisePhone(saved.whatsapp)
        : draft[field].trim() !== saved[field].trim(),
  )
}

/** The API's field names, for showing its messages under the right input. */
const apiFields: Record<string, DraftField> = {
  first_name: 'firstName',
  last_name: 'lastName',
  email: 'email',
  whatsapp_number: 'whatsapp',
  receipt_name: 'receiptName',
  billing_address: 'billingAddressId',
  followed_houses: 'houses',
}

const sectionNames: Record<DraftField, string> = {
  firstName: 'name',
  lastName: 'name',
  email: 'email',
  whatsapp: 'WhatsApp',
  receiptName: 'name on receipts',
  billingAddressId: 'billing address',
  houses: 'houses',
}

function savedSummary(fields: readonly DraftField[]): string | undefined {
  const names = [
    ...new Set(fields.filter((field) => field !== 'email').map((f) => sectionNames[f])),
  ]
  if (names.length === 0) return undefined
  const list =
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  const sentence = `${list} updated.`
  return sentence.charAt(0).toUpperCase() + sentence.slice(1)
}

function initialsOf(first: string, last: string, fallback: string): string {
  const letters = `${first.trim().charAt(0)}${last.trim().charAt(0)}`.toUpperCase()
  return letters || fallback
}

/** "Edit profile" (Figma 06): about you, receipts and houses, saved together. */
export function EditProfilePage() {
  const profile = useProfile()
  if (!profile.data) {
    return (
      <Container className="max-w-[848px] py-16">
        <p aria-busy="true" className="text-center text-sm text-muted">
          Opening your profile…
        </p>
      </Container>
    )
  }
  return <EditProfileForm profile={profile.data} />
}

function EditProfileForm({ profile }: { profile: ProfileData }) {
  const navigate = useNavigate()
  const { user, updateUser } = useSession()
  const houses = useHouses()
  const addressBook = useAddressBook()
  const saved = useMemo(() => draftFrom(profile), [profile])
  const [draft, setDraft] = useState<Draft>(saved)
  const [errors, setErrors] = useState<Partial<Record<DraftField, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [codeFor, setCodeFor] = useState<{ email: string; others: DraftField[] } | null>(null)

  const changed = changedFields(draft, saved)
  const edited = (field: DraftField) => changed.includes(field)
  const set = <K extends DraftField>(field: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const toProfile = (toast: AccountToast) => navigate(routes.profile, { state: { toast } })

  async function save(event: FormEvent) {
    event.preventDefault()
    if (changed.length === 0 || busy) return
    const whatsapp = normalisePhone(draft.whatsapp)
    if (edited('whatsapp') && whatsapp && !WHATSAPP.test(whatsapp)) {
      setErrors({ whatsapp: 'Write it with the country code, for example +1 917 555 0142.' })
      return
    }
    const patch: ProfilePatch = {
      ...(edited('firstName') ? { firstName: draft.firstName.trim() } : {}),
      ...(edited('lastName') ? { lastName: draft.lastName.trim() } : {}),
      ...(edited('whatsapp') ? { whatsapp } : {}),
      ...(edited('receiptName') ? { receiptName: draft.receiptName.trim() } : {}),
      ...(edited('billingAddressId') ? { billingAddressId: draft.billingAddressId || null } : {}),
      ...(edited('houses') ? { followedHouses: draft.houses } : {}),
    }
    setBusy(true)
    setFormError(null)
    try {
      if (Object.keys(patch).length > 0) {
        const after = await profileService().saveProfile(patch)
        if (edited('firstName') || edited('lastName')) {
          const name = [after.firstName, after.lastName].filter(Boolean).join(' ')
          updateUser({
            name,
            firstName: after.firstName,
            initials: initialsOf(after.firstName, after.lastName, user?.initials ?? ''),
          })
        }
      }
      if (edited('email')) {
        await profileService().startEmailChange(draft.email.trim())
        setCodeFor({ email: draft.email.trim(), others: changed })
        return
      }
      const summary = savedSummary(changed)
      toProfile({ title: 'Profile saved.', ...(summary ? { body: summary } : {}) })
    } catch (error) {
      if (isApiError(error) && Object.keys(error.fieldErrors).length > 0) {
        setErrors(
          Object.fromEntries(
            Object.entries(error.fieldErrors).map(([field, message]) => [
              apiFields[field] ?? 'firstName',
              message,
            ]),
          ),
        )
      } else {
        setFormError(isApiError(error) ? error.message : 'Something went wrong. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  if (codeFor) {
    return (
      <EmailCodeStep
        email={codeFor.email}
        onCancel={() => {
          setCodeFor(null)
          set('email', saved.email)
        }}
        onConfirmed={() => {
          const summary = savedSummary(codeFor.others)
          toProfile({
            title: 'Email changed.',
            body: `You sign in with ${codeFor.email} from now on.${summary ? ` ${summary}` : ''}`,
          })
        }}
      />
    )
  }

  const addressOptions = addressBook.addresses.map((address) => ({
    value: address.id,
    label: formatAddress(toPostalAddress(address)),
  }))
  const hint = (field: DraftField, text: ReactNode) => (edited(field) ? <>Edited · {text}</> : text)

  return (
    <Container className="max-w-[848px] pt-6 pb-40 md:pt-8">
      <Breadcrumbs
        trail={[
          { label: 'My Vault', to: routes.myVault },
          { label: 'Profile', to: routes.profile },
          { label: 'Edit' },
        ]}
      />
      <form noValidate onSubmit={save} className="mx-auto mt-6 max-w-[552px]">
        <div className="flex flex-col items-center text-center">
          <InitialsSeal
            initials={initialsOf(draft.firstName, draft.lastName, user?.initials ?? '')}
            size="md"
          />
          <h1 className="mt-4 font-serif text-[44px] leading-tight font-normal md:text-4xl">
            Edit profile
          </h1>
          <p className="mt-3 text-[17px] text-muted md:text-xs">
            Keep your details current. A new email needs a 6-digit code before we use it.
          </p>
        </div>

        <FormSection numeral="I" title="About you">
          <div className="grid grid-cols-2 gap-3">
            <Field label="First name" error={errors.firstName}>
              <TextInput
                value={draft.firstName}
                autoComplete="given-name"
                onChange={(event) => set('firstName', event.target.value)}
              />
            </Field>
            <Field label="Last name" error={errors.lastName}>
              <TextInput
                value={draft.lastName}
                autoComplete="family-name"
                onChange={(event) => set('lastName', event.target.value)}
              />
            </Field>
          </div>
          <Field
            label="Email"
            error={errors.email}
            hint={
              edited('email')
                ? 'Saving sends a 6-digit code to this address; your sign-in moves once you enter it.'
                : profile.emailVerified
                  ? 'Verified. Changing it sends a code to the new address.'
                  : 'Not verified yet. Changing it sends a code to the new address.'
            }
          >
            <TextInput
              type="email"
              value={draft.email}
              autoComplete="email"
              onChange={(event) => set('email', event.target.value)}
            />
          </Field>
          <Field
            label="WhatsApp (optional)"
            error={errors.whatsapp}
            hint={hint('whatsapp', 'For order updates, offer answers and Concierge.')}
          >
            <TextInput
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+1 917 555 0142"
              value={draft.whatsapp}
              onChange={(event) => set('whatsapp', event.target.value)}
            />
          </Field>
        </FormSection>

        <FormSection numeral="II" title="Receipts">
          <Field
            label="Name on receipts"
            error={errors.receiptName}
            hint={hint('receiptName', 'Leave it empty to use your name.')}
          >
            <TextInput
              value={draft.receiptName}
              placeholder={[draft.firstName, draft.lastName].filter(Boolean).join(' ')}
              onChange={(event) => set('receiptName', event.target.value)}
            />
          </Field>
          <Field
            label="Billing address"
            error={errors.billingAddressId}
            hint={
              <>
                {edited('billingAddressId') && 'Edited · '}One of your saved addresses.{' '}
                <Link to={routes.account} className="text-ink underline underline-offset-2">
                  Add or change addresses
                </Link>
              </>
            }
          >
            <SelectInput
              value={draft.billingAddressId}
              placeholder="None"
              options={addressOptions}
              onChange={(event) => set('billingAddressId', event.target.value)}
            />
          </Field>
        </FormSection>

        <FormSection numeral="III" title="Houses you follow" id="houses">
          <p className="text-[15px] text-muted md:text-[11px]">
            {edited('houses') && 'Edited · '}Pick any. We tell you when they come in.
          </p>
          {errors.houses && (
            <p role="alert" className="text-[13px] text-danger md:text-[10px]">
              {errors.houses}
            </p>
          )}
          <ul aria-label="Houses" className="flex flex-wrap gap-2">
            {(houses.data ?? []).map((house) => {
              const on = draft.houses.includes(house.slug)
              return (
                <li key={house.slug}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      set(
                        'houses',
                        on
                          ? draft.houses.filter((slug) => slug !== house.slug)
                          : [...draft.houses, house.slug],
                      )
                    }
                    className={cn(
                      'flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[15px] md:min-h-0 md:px-3 md:py-1 md:text-[11px]',
                      on ? 'border-2 border-ink bg-white text-ink' : 'border-ink/60 text-ink',
                    )}
                  >
                    {on && <CheckIcon aria-hidden className="size-3.5 md:size-2.5" />}
                    {house.name}
                  </button>
                </li>
              )
            })}
          </ul>
        </FormSection>

        {formError && (
          <p role="alert" className="mt-6 text-sm text-danger">
            {formError}
          </p>
        )}

        {changed.length > 0 && (
          <div className="fixed inset-x-0 bottom-[calc(78px+env(safe-area-inset-bottom))] z-20 border-t border-line bg-sand md:bottom-0">
            <div className="mx-auto flex max-w-[848px] items-center justify-between gap-3 px-4 py-3 md:px-10">
              <p aria-live="polite" className="text-[15px] text-muted md:text-[11px]">
                {changed.length} unsaved {changed.length === 1 ? 'change' : 'changes'}
              </p>
              <div className="flex items-center gap-4">
                <TextButton
                  onClick={() => navigate(routes.profile)}
                  className="min-h-11 text-[15px] md:min-h-0 md:text-[11px]"
                >
                  Cancel
                </TextButton>
                <Button type="submit" size="lg" disabled={busy} className="md:h-9 md:text-xs">
                  {busy ? 'Saving…' : 'Save changes'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </form>
    </Container>
  )
}

function FormSection({
  numeral,
  title,
  id,
  children,
}: {
  numeral: string
  title: string
  id?: string
  children: ReactNode
}) {
  return (
    <section id={id} aria-labelledby={`${id ?? numeral}-title`} className="mt-8 scroll-mt-24">
      <h2
        id={`${id ?? numeral}-title`}
        className="flex items-baseline gap-4 border-b border-line-gold pb-3 text-[28px] font-medium text-ink md:text-base"
      >
        <span aria-hidden className="font-serif text-[22px] text-gold-deep md:text-sm">
          {numeral}
        </span>
        {title}
      </h2>
      <div className="mt-5 space-y-5 md:mt-4 md:space-y-4">{children}</div>
    </section>
  )
}

/** "Check your new email": the code that moves her sign-in to the new address. */
function EmailCodeStep({
  email,
  onCancel,
  onConfirmed,
}: {
  email: string
  onCancel: () => void
  onConfirmed: () => void
}) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resent, setResent] = useState(false)
  useEffect(() => window.scrollTo?.(0, 0), [])

  async function confirm(event: FormEvent) {
    event.preventDefault()
    if (code.length !== 6) {
      setError('Enter all 6 digits.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await profileService().confirmEmailChange(code)
      onConfirmed()
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function resend() {
    setError(null)
    try {
      await profileService().startEmailChange(email)
      setResent(true)
    } catch (caught) {
      setError(isApiError(caught) ? caught.message : 'We couldn’t send a new code.')
    }
  }

  return (
    <Container className="max-w-[552px] py-10 md:py-16">
      <form onSubmit={confirm} className="text-center">
        <h1 className="font-serif text-[40px] leading-tight font-normal md:text-4xl">
          Check your new email
        </h1>
        <p className="mt-3 text-[17px] text-muted md:text-xs">
          We sent a 6-digit code to <span className="text-ink">{email}</span>. Your other changes
          are saved; your sign-in moves to this address once you enter the code.
        </p>
        <div className="mt-6 flex justify-center">
          <CodeInput
            value={code}
            onChange={setCode}
            label="Code from the email"
            invalid={Boolean(error)}
          />
        </div>
        {error && (
          <p role="alert" className="mt-3 text-[15px] text-danger md:text-xs">
            {error}
          </p>
        )}
        {resent && !error && (
          <p role="status" className="mt-3 text-[15px] text-muted md:text-xs">
            A new code is on its way.
          </p>
        )}
        <Button type="submit" size="lg" disabled={busy} className="mt-6 w-full">
          {busy ? 'Checking…' : 'Confirm new email'}
        </Button>
        <div className="mt-3 flex justify-center gap-6">
          <TextButton onClick={() => void resend()} className="min-h-11 text-[15px] md:text-xs">
            Send a new code
          </TextButton>
          <TextButton onClick={onCancel} className="min-h-11 text-[15px] md:text-xs">
            Keep my old email
          </TextButton>
        </div>
      </form>
    </Container>
  )
}
