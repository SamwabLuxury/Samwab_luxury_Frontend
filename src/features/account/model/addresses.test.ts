import { describe, expect, it } from 'vitest'
import type { AddressDto } from '../api/authApi'
import { addressChanges } from './addresses'

const office: AddressDto = {
  id: 'a1',
  label: 'Office',
  recipient_name: 'Adaeze Obi',
  line1: '12 Admiralty Way',
  line2: null,
  city: 'Lagos',
  region: 'Lagos',
  postal_code: '106104',
  country: 'NG',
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
        city: 'Lagos',
        region: 'Lagos',
        postal_code: '106104',
        country: 'NG',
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
          city: 'Lagos',
          country: 'NG',
          region: 'Lagos',
          postal_code: '106104',
          phone: '',
        },
      ),
    ).toEqual({ line2: null })
  })
})
