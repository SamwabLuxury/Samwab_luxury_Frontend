import { useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { Button, Field, SelectInput, TextInput } from '@/shared/ui'
import type { AddressDto } from '../api/authApi'
import type { PostalAddress } from '../data/session.mock'
import { changeAddress, saveAddress, toPostalAddress, type AddressInput } from '../model/addresses'
import { useSession } from '../model/useSession'

/** Samwab delivers within the United States only (the owners, D95). */
const COUNTRY = 'US'

/** The 50 states and DC, by USPS code: the code is what the API stores and sales tax reads. */
const states: { value: string; label: string }[] = [
  ['AL', 'Alabama'],
  ['AK', 'Alaska'],
  ['AZ', 'Arizona'],
  ['AR', 'Arkansas'],
  ['CA', 'California'],
  ['CO', 'Colorado'],
  ['CT', 'Connecticut'],
  ['DE', 'Delaware'],
  ['DC', 'District of Columbia'],
  ['FL', 'Florida'],
  ['GA', 'Georgia'],
  ['HI', 'Hawaii'],
  ['ID', 'Idaho'],
  ['IL', 'Illinois'],
  ['IN', 'Indiana'],
  ['IA', 'Iowa'],
  ['KS', 'Kansas'],
  ['KY', 'Kentucky'],
  ['LA', 'Louisiana'],
  ['ME', 'Maine'],
  ['MD', 'Maryland'],
  ['MA', 'Massachusetts'],
  ['MI', 'Michigan'],
  ['MN', 'Minnesota'],
  ['MS', 'Mississippi'],
  ['MO', 'Missouri'],
  ['MT', 'Montana'],
  ['NE', 'Nebraska'],
  ['NV', 'Nevada'],
  ['NH', 'New Hampshire'],
  ['NJ', 'New Jersey'],
  ['NM', 'New Mexico'],
  ['NY', 'New York'],
  ['NC', 'North Carolina'],
  ['ND', 'North Dakota'],
  ['OH', 'Ohio'],
  ['OK', 'Oklahoma'],
  ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'],
  ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'],
  ['SD', 'South Dakota'],
  ['TN', 'Tennessee'],
  ['TX', 'Texas'],
  ['UT', 'Utah'],
  ['VT', 'Vermont'],
  ['VA', 'Virginia'],
  ['WA', 'Washington'],
  ['WV', 'West Virginia'],
  ['WI', 'Wisconsin'],
  ['WY', 'Wyoming'],
].map(([value, label]) => ({ value: value as string, label: label as string }))

/** The state list, keeping an older saved value (e.g. "Illinois") selectable as it was typed. */
function stateOptions(saved?: string) {
  if (!saved || states.some((state) => state.value === saved)) return states
  return [{ value: saved, label: saved }, ...states]
}

type FieldName = keyof AddressInput

interface AddressFormProps {
  /** A saved address to change (PATCH); without it, the form adds a new default address. */
  address?: AddressDto
  /** Called with the saved address (a new one is already her default). */
  onSaved?: (address: PostalAddress) => void
  /** The address was already removed elsewhere (404): the list should be read again. */
  onGone?: () => void
  submitLabel?: string
}

/**
 * Adds a delivery address and makes it her default, or changes a saved one. API refusals show
 * under their fields.
 */
export function AddressForm({
  address: saved,
  onSaved,
  onGone,
  submitLabel = 'Save address',
}: AddressFormProps) {
  const { user, updateUser, refresh } = useSession()
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [problem, setProblem] = useState<string>()
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const text = (name: FieldName) => String(data.get(name) ?? '').trim()
    const input: AddressInput = {
      recipient_name: text('recipient_name'),
      line1: text('line1'),
      line2: text('line2'),
      city: text('city'),
      region: text('region'),
      postal_code: text('postal_code'),
      country: text('country'),
      phone: text('phone'),
    }

    setSaving(true)
    setErrors({})
    setProblem(undefined)
    try {
      if (saved) {
        const changed = await changeAddress(saved, input)
        const address = toPostalAddress(changed)
        if (changed.is_default) updateUser({ address })
        if (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') await refresh()
        onSaved?.(address)
        return
      }
      const address = await saveAddress(input)
      updateUser({ address })
      if (process.env.NEXT_PUBLIC_DATA_SOURCE === 'api') await refresh()
      onSaved?.(address)
    } catch (error) {
      if (!isApiError(error)) throw error
      if (error.status === 404) {
        onGone?.()
        return
      }
      setErrors(error.fieldErrors as Partial<Record<FieldName, string>>)
      setProblem(error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
      <Field label="Full name" error={errors.recipient_name} className="sm:col-span-2">
        <TextInput
          name="recipient_name"
          autoComplete="name"
          defaultValue={saved?.recipient_name ?? (user?.name === user?.email ? '' : user?.name)}
          required
        />
      </Field>
      <Field label="Address" error={errors.line1} className="sm:col-span-2">
        <TextInput name="line1" autoComplete="address-line1" defaultValue={saved?.line1} required />
      </Field>
      <Field label="Apartment, suite (optional)" error={errors.line2} className="sm:col-span-2">
        <TextInput name="line2" autoComplete="address-line2" defaultValue={saved?.line2 ?? ''} />
      </Field>
      <Field label="City" error={errors.city}>
        <TextInput name="city" autoComplete="address-level2" defaultValue={saved?.city} required />
      </Field>
      <Field label="State" error={errors.region}>
        <SelectInput
          name="region"
          autoComplete="address-level1"
          options={stateOptions(saved?.region)}
          defaultValue={saved?.region ?? 'IL'}
        />
      </Field>
      <Field label="ZIP code" error={errors.postal_code}>
        <TextInput
          name="postal_code"
          autoComplete="postal-code"
          defaultValue={saved?.postal_code}
        />
      </Field>
      <Field label="Country" hint="We deliver within the United States." error={errors.country}>
        <TextInput value="United States" readOnly aria-readonly />
      </Field>
      <input type="hidden" name="country" value={COUNTRY} />
      <Field label="Phone (optional)" error={errors.phone} className="sm:col-span-2">
        <TextInput name="phone" type="tel" autoComplete="tel" defaultValue={saved?.phone ?? ''} />
      </Field>
      {problem && Object.keys(errors).length === 0 && (
        <p role="alert" className="text-[11px] text-danger sm:col-span-2">
          {problem}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" size="sm" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
