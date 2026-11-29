import type { PostalAddress } from '@/features/account'
import { Field, SelectInput, TextInput } from '@/shared/ui'
import { countryOptions, stateOptions, UNITED_STATES } from '../lib/address'

interface AddressFieldsProps {
  value: PostalAddress
  onChange: (address: PostalAddress) => void
}

/** Where the member's courier delivers to. Fields belong to the checkout form around them. */
export function AddressFields({ value, onChange }: AddressFieldsProps) {
  const inUnitedStates = value.country === UNITED_STATES
  const set = (patch: Partial<PostalAddress>) => onChange({ ...value, ...patch })

  return (
    <fieldset className="mt-5 space-y-3.5">
      <legend className="mb-3 text-xs text-ink">Delivery address</legend>
      <Field label="Country">
        <SelectInput
          required
          autoComplete="country-name"
          options={countryOptions}
          placeholder="Choose a country"
          value={value.country}
          // A state or region from another country no longer applies.
          onChange={(event) => set({ country: event.target.value, region: '' })}
        />
      </Field>
      <Field label="Address">
        <TextInput
          required
          autoComplete="address-line1"
          placeholder="House number and street"
          value={value.line1}
          onChange={(event) => set({ line1: event.target.value })}
        />
      </Field>
      <Field label="Apartment or landmark (optional)">
        <TextInput
          autoComplete="address-line2"
          value={value.line2 ?? ''}
          onChange={(event) => set({ line2: event.target.value })}
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="City">
          <TextInput
            required
            autoComplete="address-level2"
            value={value.city}
            onChange={(event) => set({ city: event.target.value })}
          />
        </Field>
        {inUnitedStates ? (
          <Field label="State">
            <SelectInput
              required
              autoComplete="address-level1"
              options={stateOptions}
              placeholder="Choose"
              value={value.region}
              onChange={(event) => set({ region: event.target.value })}
            />
          </Field>
        ) : (
          <Field label="State or region">
            <TextInput
              autoComplete="address-level1"
              value={value.region}
              onChange={(event) => set({ region: event.target.value })}
            />
          </Field>
        )}
        <Field label={inUnitedStates ? 'ZIP code' : 'Postcode (optional)'}>
          <TextInput
            required={inUnitedStates}
            autoComplete="postal-code"
            value={value.postcode}
            onChange={(event) => set({ postcode: event.target.value })}
          />
        </Field>
      </div>
    </fieldset>
  )
}
