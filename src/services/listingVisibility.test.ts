import { describe, expect, it } from 'vitest'
import {
  businessesFromListingsOrFallback,
  filterToPublishedListingIds,
  isPublishedListingRecord,
} from './listingVisibility'

describe('isPublishedListingRecord', () => {
  it('is true only when itemsCount > 0', () => {
    expect(isPublishedListingRecord({ itemsCount: 3 })).toBe(true)
    expect(isPublishedListingRecord({ itemsCount: 0 })).toBe(false)
    expect(isPublishedListingRecord({ itemsCount: -1 })).toBe(false)
    expect(isPublishedListingRecord({})).toBe(false)
    expect(isPublishedListingRecord(null)).toBe(false)
    expect(isPublishedListingRecord(undefined)).toBe(false)
  })
})

describe('businessesFromListingsOrFallback', () => {
  it('uses a successful empty listings read and does not fall back', () => {
    expect(businessesFromListingsOrFallback([], [{ businessId: 'legacy' }])).toEqual([])
  })

  it('uses listings when the index has businesses', () => {
    const listed = [{ businessId: 'a' }]
    expect(businessesFromListingsOrFallback(listed, [{ businessId: 'legacy' }])).toBe(listed)
  })

  it('falls back only when the listings read failed (null)', () => {
    const fallback = [{ businessId: 'legacy' }]
    expect(businessesFromListingsOrFallback(null, fallback)).toBe(fallback)
  })
})

describe('filterToPublishedListingIds', () => {
  it('keeps only businesses present in VantixListings', () => {
    const published = new Set(['listed'])
    expect(
      filterToPublishedListingIds(
        [{ businessId: 'listed' }, { businessId: 'unlisted' }],
        published,
      ),
    ).toEqual([{ businessId: 'listed' }])
  })
})
