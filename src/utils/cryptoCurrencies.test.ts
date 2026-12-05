import { describe, expect, it } from 'vitest'
import { CRYPTO_PAY_CURRENCY_OPTIONS } from '../services/paymentService'

describe('crypto pay currencies', () => {
  it('offers USDT (TRC20) only — no Bitcoin', () => {
    expect(CRYPTO_PAY_CURRENCY_OPTIONS.map((o) => o.id)).toEqual(['usdttrc20'])
    expect(CRYPTO_PAY_CURRENCY_OPTIONS.some((o) => /btc|bitcoin/i.test(o.id + o.label))).toBe(false)
  })
})
