import { describe, expect, it } from 'vitest'
import { EMPTY_GUEST_CARD, toOneTimeCardPayload, validateGuestOneTimeCard } from './guestCheckout'

describe('guest one-time card', () => {
  const good = { cardNumber: '4580 0000 0000 0000', expiryMonth: '3', expiryYear: '2029', holderId: '123456782', cvv: '123' }

  it('accepts a complete card', () => {
    expect(validateGuestOneTimeCard(good)).toEqual({})
  })

  it('flags every missing field', () => {
    const err = validateGuestOneTimeCard(EMPTY_GUEST_CARD)
    expect(Object.keys(err).sort()).toEqual(['cardNumber', 'cvv', 'expiryMonth', 'expiryYear', 'holderId'])
  })

  it('normalizes the server payload (no token / save flags)', () => {
    expect(toOneTimeCardPayload(good)).toEqual({
      cvv: '123',
      oneTimeCard: { cardNumber: '4580000000000000', expiryMonth: '03', expiryYear: '29', holderId: '123456782' },
    })
  })
})
