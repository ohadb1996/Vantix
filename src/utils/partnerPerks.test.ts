import { describe, expect, it } from 'vitest'
import { buildPartnerPerks } from './partnerPerks'
import type { BusinessWithMenu } from '../services/orderService'

const biz = (over: Partial<BusinessWithMenu>): BusinessWithMenu => ({
  businessId: 'b',
  businessName: 'עסק',
  itemsCount: 3,
  categoriesCount: 1,
  ...over,
})

describe('buildPartnerPerks', () => {
  it('keeps only businesses with cashback', () => {
    const perks = buildPartnerPerks([
      biz({ businessId: 'a', cashbackPercent: 5 }),
      biz({ businessId: 'b' }),
      biz({ businessId: 'c', cashbackPercent: 0 }),
    ])
    expect(perks.map((p) => p.businessId)).toEqual(['a'])
  })

  it('sorts open first, then highest percent, then name', () => {
    const perks = buildPartnerPerks([
      biz({ businessId: 'closed10', businessName: 'א', cashbackPercent: 10, isOpenNow: false }),
      biz({ businessId: 'open5b', businessName: 'ב', cashbackPercent: 5, isOpenNow: true }),
      biz({ businessId: 'open5a', businessName: 'א', cashbackPercent: 5, isOpenNow: true }),
      biz({ businessId: 'open8', businessName: 'ג', cashbackPercent: 8 }),
    ])
    expect(perks.map((p) => p.businessId)).toEqual(['open8', 'open5a', 'open5b', 'closed10'])
  })

  it('returns an empty list when nobody offers cashback', () => {
    expect(buildPartnerPerks([])).toEqual([])
  })
})
