import { describe, expect, it } from 'vitest'
import {
  VANTIX_BILLING_FREQUENCIES,
  VANTIX_BILLING_FREQUENCY_IDS,
  VANTIX_BUSINESS_MAX_MENU_PRODUCTS,
  VANTIX_BUSINESS_PLANS,
  VANTIX_BUSINESS_PROCESSING_FEE_PCT,
  VANTIX_BUSINESS_PLAN_ORDER,
  SEO_PROMOTION_TEXT,
  VANTIX_BUSINESS_COMPARISON_ROWS,
  billingAmountFor,
  discountBadgeFor,
  featuresFor,
  isVantixBillingFrequency,
  isVantixBusinessPlanId,
  menuProductsFeatureText,
  processingFeeFeatureText,
  monthlyPriceFor,
  savingsFor,
  savingsLabelFor,
} from './vantixBusinessPlans'

describe('vantixBusinessPlans catalog', () => {
  it('has exactly three paid tiers and no free tier', () => {
    expect(VANTIX_BUSINESS_PLAN_ORDER).toEqual(['basic', 'premium', 'vip'])
    expect(Object.keys(VANTIX_BUSINESS_PLANS).sort()).toEqual(['basic', 'premium', 'vip'])
    for (const id of VANTIX_BUSINESS_PLAN_ORDER) {
      expect(VANTIX_BUSINESS_PLANS[id].monthlyPrice).toBeGreaterThan(0)
    }
    expect(isVantixBusinessPlanId('free')).toBe(false)
  })

  it('monthly prices are 30 / 75 / 150 (incl. VAT)', () => {
    expect(VANTIX_BUSINESS_PLANS.basic.monthlyPrice).toBe(30)
    expect(VANTIX_BUSINESS_PLANS.premium.monthlyPrice).toBe(75)
    expect(VANTIX_BUSINESS_PLANS.vip.monthlyPrice).toBe(150)
  })

  it('billing periods: monthly / yearly -20% / two-year -25%', () => {
    expect(VANTIX_BILLING_FREQUENCY_IDS).toEqual(['monthly', 'yearly', 'twoYear'])
    expect(VANTIX_BILLING_FREQUENCIES.monthly).toMatchObject({ months: 1, discountPercent: 0, label: 'חודשי' })
    expect(VANTIX_BILLING_FREQUENCIES.yearly).toMatchObject({ months: 12, discountPercent: 20, label: 'שנתי' })
    expect(VANTIX_BILLING_FREQUENCIES.twoYear).toMatchObject({ months: 24, discountPercent: 25, label: 'דו שנתי' })
    expect(discountBadgeFor('monthly')).toBeNull()
    expect(discountBadgeFor('yearly')).toBe('חיסכון 20%')
    expect(discountBadgeFor('twoYear')).toBe('חיסכון 25%')
  })

  it('type guards', () => {
    expect(isVantixBillingFrequency('twoYear')).toBe(true)
    expect(isVantixBillingFrequency('weekly')).toBe(false)
    expect(isVantixBusinessPlanId(undefined)).toBe(false)
  })
})

describe('pricing (same rounding/charging logic as partners subscriptionPlans)', () => {
  // [plan, frequency, displayed monthly, charged upfront, saved over the period]
  const table: [Parameters<typeof monthlyPriceFor>[0], Parameters<typeof monthlyPriceFor>[1], number, number, number][] = [
    ['basic', 'monthly', 30, 30, 0],
    ['basic', 'yearly', 24, 288, 72],
    ['basic', 'twoYear', 23, 552, 168], // 22.5 → 23 (Math.round), כמו בפארטנרס
    ['premium', 'monthly', 75, 75, 0],
    ['premium', 'yearly', 60, 720, 180],
    ['premium', 'twoYear', 56, 1344, 456], // 56.25 → 56
    ['vip', 'monthly', 150, 150, 0],
    ['vip', 'yearly', 120, 1440, 360],
    ['vip', 'twoYear', 113, 2712, 888], // 112.5 → 113
  ]

  it.each(table)('%s / %s → ₪%s/mo, charged ₪%s, saves ₪%s', (plan, freq, monthly, charged, saved) => {
    expect(monthlyPriceFor(plan, freq)).toBe(monthly)
    expect(billingAmountFor(plan, freq)).toBe(charged)
    expect(savingsFor(plan, freq)).toBe(saved)
  })

  it('charges the full period upfront = displayed monthly × months', () => {
    for (const plan of VANTIX_BUSINESS_PLAN_ORDER) {
      for (const f of VANTIX_BILLING_FREQUENCY_IDS) {
        expect(billingAmountFor(plan, f)).toBe(monthlyPriceFor(plan, f) * VANTIX_BILLING_FREQUENCIES[f].months)
      }
    }
  })

  it('a longer period never costs more per month, and always saves', () => {
    for (const plan of VANTIX_BUSINESS_PLAN_ORDER) {
      expect(monthlyPriceFor(plan, 'yearly')).toBeLessThan(monthlyPriceFor(plan, 'monthly'))
      expect(monthlyPriceFor(plan, 'twoYear')).toBeLessThanOrEqual(monthlyPriceFor(plan, 'yearly'))
      expect(savingsFor(plan, 'twoYear')).toBeGreaterThan(savingsFor(plan, 'yearly'))
    }
  })

  it('savings label: none for monthly, per-year / per-two-years otherwise', () => {
    expect(savingsLabelFor('basic', 'monthly')).toBeNull()
    expect(savingsLabelFor('premium', 'yearly')).toBe('חיסכון של ₪180 בשנה')
    expect(savingsLabelFor('premium', 'twoYear')).toBe('חיסכון של ₪456 בשנתיים')
    expect(savingsLabelFor('vip', 'twoYear')).toBe('חיסכון של ₪888 בשנתיים')
  })
})

describe('features (draft data)', () => {
  it('product-count limits: Basic 40, Premium 70, VIP 120', () => {
    expect(VANTIX_BUSINESS_MAX_MENU_PRODUCTS).toEqual({ basic: 40, premium: 70, vip: 120 })
    expect(menuProductsFeatureText('basic')).toBe('עד 40 מוצרים בתפריט')
    expect(menuProductsFeatureText('premium')).toBe('עד 70 מוצרים בתפריט')
    expect(menuProductsFeatureText('vip')).toBe('עד 120 מוצרים בתפריט')
  })

  it('processing fees: Basic 4%, Premium 3%, VIP 2% per transaction', () => {
    expect(VANTIX_BUSINESS_PROCESSING_FEE_PCT).toEqual({ basic: 4, premium: 3, vip: 2 })
    expect(processingFeeFeatureText('basic')).toBe('עמלת סליקה 4% לעסקה')
    expect(processingFeeFeatureText('premium')).toBe('עמלת סליקה 3% לעסקה')
    expect(processingFeeFeatureText('vip')).toBe('עמלת סליקה 2% לעסקה')
  })

  it('tier content follows the brief', () => {
    expect(featuresFor('basic')).toEqual([
      'עמלת סליקה 4% לעסקה',
      'עד 40 מוצרים בתפריט',
      'קידום SEO ומיקום מועדף בחיפוש בגוגל – בסיסי',
    ])
    expect(featuresFor('premium')).toEqual([
      'עמלת סליקה 3% לעסקה',
      'עד 70 מוצרים בתפריט',
      'קידום SEO ומיקום מועדף בחיפוש בגוגל – מורחב',
      'התראות פוש בסיסיות ללקוחות הקצה',
      'תמיכה בריבוי סניפים',
    ])
    expect(featuresFor('vip')).toEqual([
      'עמלת סליקה 2% לעסקה',
      'עד 120 מוצרים בתפריט',
      'קידום SEO ומיקום מועדף בחיפוש בגוגל – מורחב',
      'תמיכה בריבוי סניפים',
      'גישה לרשימת המועדפים של הלקוחות',
    ])
    expect(featuresFor('premium')).not.toContain('דוחות מכירות בסיסיים')
    expect(featuresFor('vip')).not.toContain('דוחות מלאים')
    expect(featuresFor('vip')).not.toContain('מיקום מועדף בחיפוש')
  })

  it('SEO + preferred Google placement: basic in Basic, extended in Premium and VIP (one combined line)', () => {
    expect(featuresFor('basic')).toContain(SEO_PROMOTION_TEXT.basic)
    expect(featuresFor('premium')).toContain(SEO_PROMOTION_TEXT.premium)
    expect(featuresFor('vip')).toContain(SEO_PROMOTION_TEXT.vip)
    expect(SEO_PROMOTION_TEXT.basic).toBe('קידום SEO ומיקום מועדף בחיפוש בגוגל – בסיסי')
    expect(SEO_PROMOTION_TEXT.premium).toBe('קידום SEO ומיקום מועדף בחיפוש בגוגל – מורחב')
    expect(SEO_PROMOTION_TEXT.premium).toBe(SEO_PROMOTION_TEXT.vip)
  })
})

describe('comparison table', () => {
  it('has a cell for every tier in every row, and includes all brief features', () => {
    const ids = VANTIX_BUSINESS_COMPARISON_ROWS.map((r) => r.id)
    expect(ids).toEqual(['fee', 'products', 'seo', 'push', 'branches', 'favorites'])
    for (const row of VANTIX_BUSINESS_COMPARISON_ROWS) {
      for (const plan of VANTIX_BUSINESS_PLAN_ORDER) expect(row.cells[plan]).toBeDefined()
    }
  })

  it('SEO row is a single Google SEO + preferred-placement row', () => {
    const seo = VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'seo')!
    expect(seo.label).toBe('קידום SEO ומיקום מועדף בגוגל')
    expect(seo.cells).toEqual({ basic: 'בסיסי', premium: 'מורחב', vip: 'מורחב' })
    expect(VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'placement')).toBeUndefined()
  })

  it('fee row uses the decided percentages', () => {
    const fee = VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'fee')!
    expect(fee.cells).toEqual({
      basic: 'עמלת סליקה 4% לעסקה',
      premium: 'עמלת סליקה 3% לעסקה',
      vip: 'עמלת סליקה 2% לעסקה',
    })
  })

  it('products row uses the decided limits', () => {
    const products = VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'products')!
    expect(products.cells).toEqual({
      basic: 'עד 40 מוצרים בתפריט',
      premium: 'עד 70 מוצרים בתפריט',
      vip: 'עד 120 מוצרים בתפריט',
    })
  })

  it('multi-branch is included in Premium and VIP, not Basic', () => {
    const branches = VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'branches')!
    expect(branches.cells).toEqual({ basic: false, premium: true, vip: true })
  })

  it('favorites remains VIP-only', () => {
    const favorites = VANTIX_BUSINESS_COMPARISON_ROWS.find((r) => r.id === 'favorites')!
    expect(favorites.cells).toEqual({ basic: false, premium: false, vip: true })
  })
})
