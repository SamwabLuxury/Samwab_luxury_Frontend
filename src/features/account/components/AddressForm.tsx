import { useState, type FormEvent } from 'react'
import { isApiError } from '@/shared/api'
import { Button, Field, SelectInput, TextInput } from '@/shared/ui'
import type { PostalAddress } from '../data/session.mock'
import { saveAddress, type AddressInput } from '../model/addresses'
import { useSession } from '../model/useSession'

/** Countries a courier can collect for; the API takes the two-letter code. */
const countries = [
  { value: 'US', label: 'United States' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'CA', label: 'Canada' },
  { value: 'FR', label: 'France' },
  { value: 'AE', label: 'United Arab Emirates' },
]

type FieldName = keyof AddressInput

interface AddressFormProps {
  /** Called with the saved address, already her default. */
  onSaved?: (address: PostalAddress) => void
  submitLabel?: string
}

/** Adds a delivery address and makes it her default. API refusals show under their fields. */
export function AddressForm({ onSaved, submitLabel = 'Save address' }: AddressFormProps) {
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
      const address = await saveAddress(input)
      updateUser({ address })
      await refresh()
      onSaved?.(address)
    } catch (error) {
      if (!isApiError(error)) throw error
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
          defaultValue={user?.name === user?.email ? '' : user?.name}
          required
        />
      </Field>
      <Field label="Address" error={errors.line1} className="sm:col-span-2">
        <TextInput name="line1" autoComplete="address-line1" required />
      </Field>
      <Field label="Apartment, suite (optional)" error={errors.line2} className="sm:col-span-2">
        <TextInput name="line2" autoComplete="address-line2" />
      </Field>
      <Field label="City" error={errors.city}>
        <TextInput name="city" autoComplete="address-level2" required />
      </Field>
      <Field label="State or region" error={errors.region}>
        <TextInput name="region" autoComplete="address-level1" />
      </Field>
      <Field label="ZIP or postal code" error={errors.postal_code}>
        <TextInput name="postal_code" autoComplete="postal-code" />
      </Field>
      <Field label="Country" error={errors.country}>
        <SelectInput name="country" options={countries} defaultValue="US" />
      </Field>
      <Field label="Phone (optional)" error={errors.phone} className="sm:col-span-2">
        <TextInput name="phone" type="tel" autoComplete="tel" />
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
