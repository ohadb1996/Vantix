import { describe, expect, it } from 'vitest'
import {
  FULL_ADDRESS_REQUIRED_MESSAGE,
  REQUIRED_FIELD_MESSAGE,
  validateSavedAddressForm,
} from './savedAddressForm'

const valid = {
  label: 'בית',
  city: 'תל אביב',
  street: 'דיזנגוף',
  floor: '3',
  apartment: '12',
  notes: 'לחייג בהגעה',
}

describe('validateSavedAddressForm', () => {
  it('accepts a complete form even when building code is omitted', () => {
    expect(validateSavedAddressForm(valid)).toEqual({})
  })

  it('requires nickname, full address, floor, apartment and courier notes', () => {
    expect(validateSavedAddressForm({ ...valid, label: '  ', floor: '', apartment: '', notes: '' })).toEqual({
      label: REQUIRED_FIELD_MESSAGE,
      floor: REQUIRED_FIELD_MESSAGE,
      apartment: REQUIRED_FIELD_MESSAGE,
      notes: REQUIRED_FIELD_MESSAGE,
    })
    expect(validateSavedAddressForm({ ...valid, city: '', street: '' })).toEqual({
      fullAddress: FULL_ADDRESS_REQUIRED_MESSAGE,
    })
  })
})
