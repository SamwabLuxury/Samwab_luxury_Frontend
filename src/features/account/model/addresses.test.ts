import { describe, expect, it } from 'vitest'
import type { AddressDto } from '../api/authApi'
import { addressChanges } from './addresses'

const office: AddressDto = {
  id: 'a1',
  label: 'Office',
  recipient_name: 'Adaeze Obi',
  line1: '12 Admiralty Way',
  line2: null,
  city: 'Chicago',
  region: 'IL',
  postal_code: '106104',
  country: 'US',
  phone: null,
  is_default: false,
}

describe('addressChanges', () => {
  it('sends only what changes', () => {
    expect(
      addressChanges(office, {
        recipient_name: 'Adaeze Obi',
        line1: '14 Admiralty Way',
        line2: '',
        city: 'Chicago',
        region: 'IL',
        postal_code: '106104',
        country: 'US',
        phone: '',
      }),
    ).toEqual({ line1: '14 Admiralty Way' })
  })

  it('clears an apartment line with null', () => {
    expect(
      addressChanges(
        { ...office, line2: 'Floor 3' },
        {
          recipient_name: 'Adaeze Obi',
          line1: '12 Admiralty Way',
          line2: '',
          city: 'Chicago',
          country: 'US',
          region: 'IL',
          postal_code: '106104',
          phone: '',
        },
      ),
    ).toEqual({ line2: null })
  })
})
