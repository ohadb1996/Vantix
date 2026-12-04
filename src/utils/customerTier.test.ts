import { describe, expect, it } from 'vitest'
import {
  GUEST_CHECKOUT_ENABLED,
  getCustomerCapabilities,
  getCustomerTier,
  isRegisteredCustomer,
} from './customerTier'

describe('customerTier', () => {
  it('treats signed-out users as guests', () => {
    expect(getCustomerTier(null)).toBe('guest')
    expect(getCustomerTier(undefined)).toBe('guest')
    expect(getCustomerTier({ uid: '' })).toBe('guest')
  })

  it('treats anonymous firebase users as guests', () => {
    expect(getCustomerTier({ uid: 'a1', isAnonymous: true })).toBe('guest')
    expect(isRegisteredCustomer({ uid: 'a1', isAnonymous: true })).toBe(false)
  })

  it('treats real accounts as registered', () => {
    expect(getCustomerTier({ uid: 'u1', isAnonymous: false })).toBe('registered')
    expect(getCustomerTier({ uid: 'u1' })).toBe('registered')
  })

  it('guest checkout is off by default (payments need an account)', () => {
    expect(GUEST_CHECKOUT_ENABLED).toBe(false)
  })

  it('gates wallet, wallet payment and cashback to registered customers', () => {
    const guest = getCustomerCapabilities(null)
    expect(guest).toMatchObject({
      tier: 'guest',
      canBrowse: true,
      canOrder: false,
      canViewWallet: false,
      canPayWithWallet: false,
      earnsCashback: false,
    })

    const registered = getCustomerCapabilities({ uid: 'u1', isAnonymous: false })
    expect(registered).toMatchObject({
      tier: 'registered',
      canOrder: true,
      canViewWallet: true,
      canPayWithWallet: true,
      earnsCashback: true,
    })
  })

  it('lets guests order (but nothing else) when guest checkout is enabled', () => {
    const guest = getCustomerCapabilities(null, { guestCheckoutEnabled: true })
    expect(guest.canOrder).toBe(true)
    expect(guest.canViewWallet).toBe(false)
    expect(guest.earnsCashback).toBe(false)
  })
})
