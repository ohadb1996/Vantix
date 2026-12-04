import { describe, expect, it } from 'vitest'
import {
  filterWalletTransactions,
  formatPercent,
  formatSignedShekel,
  orderCashbackCredited,
  summarizeWalletTransactions,
} from './walletDisplay'

const REF = new Date(2026, 11, 4, 12, 0, 0) // Dec 2026 (local)

const txs = [
  { amount: 5, type: 'cashback', createdAt: new Date(2026, 11, 2).toISOString() },
  { amount: 7.25, type: 'cashback', createdAt: new Date(2026, 10, 20).toISOString() },
  { amount: -3, type: 'order_payment', createdAt: new Date(2026, 11, 3).toISOString() },
  { amount: 10, type: 'credit', createdAt: new Date(2026, 11, 1).toISOString() },
  { amount: Number.NaN, type: 'cashback', createdAt: new Date(2026, 11, 1).toISOString() },
]

describe('walletDisplay', () => {
  it('summarizes cashback (all-time + this month) and spend', () => {
    expect(summarizeWalletTransactions(txs, REF)).toEqual({
      cashbackEarned: 12.25,
      cashbackThisMonth: 5,
      spent: 3,
      cashbackCount: 2,
    })
  })

  it('returns zeros for an empty wallet', () => {
    expect(summarizeWalletTransactions([], REF)).toEqual({
      cashbackEarned: 0,
      cashbackThisMonth: 0,
      spent: 0,
      cashbackCount: 0,
    })
  })

  it('filters cashback only', () => {
    expect(filterWalletTransactions(txs, 'all')).toHaveLength(5)
    expect(filterWalletTransactions(txs, 'cashback')).toHaveLength(3)
  })

  it('formats signed shekel amounts', () => {
    expect(formatSignedShekel(5)).toBe('+₪5.00')
    expect(formatSignedShekel(-12.5)).toBe('-₪12.50')
    expect(formatSignedShekel(0)).toBe('₪0.00')
    expect(formatSignedShekel(Number.NaN)).toBe('₪0.00')
  })

  it('formats percents', () => {
    expect(formatPercent(5)).toBe('5%')
    expect(formatPercent(7.5)).toBe('7.5%')
    expect(formatPercent(Number.NaN)).toBe('0%')
  })

  it('reads credited cashback off an order', () => {
    expect(orderCashbackCredited({ cashback_credited: true, cashback_amount: 4.5 })).toBe(4.5)
    expect(orderCashbackCredited({ cashback_credited: false, cashback_amount: 4.5 })).toBe(0)
    expect(orderCashbackCredited({ cashback_credited: true })).toBe(0)
    expect(orderCashbackCredited({})).toBe(0)
  })
})
