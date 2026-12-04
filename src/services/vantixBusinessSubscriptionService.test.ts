import { describe, expect, it } from 'vitest'
import {
  startVantixSubscriptionCheckout,
  VantixSubscriptionBackendNotReadyError,
} from './vantixBusinessSubscriptionService'

describe('startVantixSubscriptionCheckout (stub)', () => {
  it('rejects with the not-ready error and performs no payment', async () => {
    await expect(startVantixSubscriptionCheckout({ planId: 'basic', frequency: 'yearly' })).rejects.toBeInstanceOf(
      VantixSubscriptionBackendNotReadyError,
    )
  })
})
