import { describe, expect, it } from 'vitest'
import { buildGoogleReviewUrl, resolveGoogleReviewRequest } from './googleReview'

const PID = 'ChIJN1t_tDeuEmsRUsoyG83frY4'

describe('googleReview (mirror of partners shared)', () => {
  it('builds the URL and rejects bad ids', () => {
    expect(buildGoogleReviewUrl(PID)).toBe(`https://search.google.com/local/writereview?placeid=${PID}`)
    expect(buildGoogleReviewUrl('bad')).toBeNull()
    expect(buildGoogleReviewUrl(undefined)).toBeNull()
  })
  it('shows only for delivered orders with a place id', () => {
    expect(resolveGoogleReviewRequest({ orderStatus: 'delivery_created', deliveryStatus: 'delivered', placeId: PID })).not.toBeNull()
    expect(resolveGoogleReviewRequest({ orderStatus: 'completed', placeId: PID })).not.toBeNull()
    expect(resolveGoogleReviewRequest({ deliveryStatus: 'picked_up', placeId: PID })).toBeNull()
    expect(resolveGoogleReviewRequest({ orderStatus: 'cancelled', deliveryStatus: 'delivered', placeId: PID })).toBeNull()
    expect(resolveGoogleReviewRequest({ deliveryStatus: 'delivered' })).toBeNull()
  })
})
