import { describe, expect, it } from 'vitest'
import {
  GUEST_CHECKOUT_ENABLED,
  getCheckoutPaymentTypes,
  getCustomerCapabilities,
  getCustomerTier,
  isPaymentTypeAllowedForTier,
  isRegisteredCustomer,
  shouldRequireLoginForMenu,
  splitAuthUser,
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

  it('guest checkout is enabled on this branch', () => {
    expect(GUEST_CHECKOUT_ENABLED).toBe(true)
  })

  it('gates wallet, wallet payment and cashback to registered customers', () => {
    const guest = getCustomerCapabilities(null, { guestCheckoutEnabled: false })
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

  it('anonymous users get guest capabilities: can order, no wallet / cashback / saved payments', () => {
    const anon = getCustomerCapabilities({ uid: 'anon1', isAnonymous: true })
    expect(anon).toMatchObject({
      tier: 'guest',
      canOrder: true,
      canViewWallet: false,
      canPayWithWallet: false,
      earnsCashback: false,
      canSavePaymentMethods: false,
    })
    expect(getCustomerCapabilities({ uid: 'u1' }).canSavePaymentMethods).toBe(true)
  })

  it('guests never get wallet balance as a payment option', () => {
    expect(getCheckoutPaymentTypes('guest')).not.toContain('wallet_balance')
    expect(getCheckoutPaymentTypes('registered')).toContain('wallet_balance')
    expect(isPaymentTypeAllowedForTier('wallet_balance', 'guest')).toBe(false)
    expect(isPaymentTypeAllowedForTier('credit', 'guest')).toBe(true)
    expect(isPaymentTypeAllowedForTier(undefined, 'registered')).toBe(false)
  })

  it('splits the firebase user into registered vs guest session', () => {
    expect(splitAuthUser(null)).toEqual({ registeredUser: null, guestSessionUser: null })
    const anon = { uid: 'a', isAnonymous: true }
    expect(splitAuthUser(anon)).toEqual({ registeredUser: null, guestSessionUser: anon })
    const real = { uid: 'r', isAnonymous: false }
    expect(splitAuthUser(real)).toEqual({ registeredUser: real, guestSessionUser: null })
  })

  it('guests tapping a restaurant are never pushed to login when guest checkout is on', () => {
    expect(shouldRequireLoginForMenu(false)).toBe(false)
    expect(shouldRequireLoginForMenu(true)).toBe(false)
    expect(shouldRequireLoginForMenu(false, { guestCheckoutEnabled: false })).toBe(true)
  })
})
