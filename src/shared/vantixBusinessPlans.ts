/**
 * קטלוג מסלולי המנוי "Vantix לעסקים" — מקור האמת היחיד.
 *
 * זה מנוי של בעל עסק שמוכר ללקוחות הקצה של Vantix (תפריט, הזמנות, סליקה),
 * ולא מסלולי המשלוחים של maxDelivery. אין מסלול חינמי: Basic / Premium / VIP בלבד.
 *
 * מוסכמות (זהות ללוגיקה ב-`maxDelivery-partners/shared/subscriptionPlans.ts`):
 * - כל המחירים בשקלים **כולל מע״מ**.
 * - `monthlyPrice` הוא המחיר בתשלום חודשי. בתשלום שנתי / דו־שנתי מוצג מחיר חודשי
 *   נמוך יותר (`monthlyPriceFor`, מעוגל לשקל שלם), אבל נגבה בפועל כל התקופה מראש
 *   בעסקה אחת (`billingAmountFor`).
 * - הנחות: שנתי 20%, דו־שנתי 25%.
 *
 * מה עדיין טיוטה — הכול כאן, ומסומן TODO(Ohad): תוכן המסלולים (`FEATURES`),
 * מספרי מגבלת המוצרים (`maxMenuProducts`) ואחוזי עמלת הסליקה. עד שיוחלט — לא
 * מוצגים מספרים, רק ניסוח יחסי ("מופחתת" / "נמוכה יותר" / "הנמוכה ביותר").
 */

export type VantixBusinessPlanId = 'basic' | 'premium' | 'vip'

export type VantixBillingFrequency = 'monthly' | 'yearly' | 'twoYear'

export const VANTIX_YEARLY_DISCOUNT_PCT = 20
export const VANTIX_TWO_YEAR_DISCOUNT_PCT = 25

export interface VantixBillingFrequencyMeta {
  label: string
  /** מספר החודשים שנגבים מראש בעסקה אחת, וגם אורך מחזור החיוב. */
  months: number
  discountPercent: number
}

export const VANTIX_BILLING_FREQUENCIES: Record<VantixBillingFrequency, VantixBillingFrequencyMeta> = {
  monthly: { label: 'חודשי', months: 1, discountPercent: 0 },
  yearly: { label: 'שנתי', months: 12, discountPercent: VANTIX_YEARLY_DISCOUNT_PCT },
  twoYear: { label: 'דו שנתי', months: 24, discountPercent: VANTIX_TWO_YEAR_DISCOUNT_PCT },
}

export const VANTIX_BILLING_FREQUENCY_IDS: VantixBillingFrequency[] = ['monthly', 'yearly', 'twoYear']

/** מהזול ליקר — לתצוגה ולהשוואת מסלולים. */
export const VANTIX_BUSINESS_PLAN_ORDER: VantixBusinessPlanId[] = ['basic', 'premium', 'vip']

/** המסלול שמסומן "הכי פופולרי". */
export const VANTIX_BUSINESS_POPULAR_PLAN: VantixBusinessPlanId = 'premium'

/**
 * מגבלת מוצרים בתפריט לכל מסלול.
 * TODO(Ohad): placeholder — `null` = עדיין לא הוחלט, ולכן הכרטיס מציג ניסוח בלי
 * מספר. כשייקבע מספר, מכניסים אותו כאן (בלבד) והניסוח "עד X מוצרים בתפריט"
 * נבנה אוטומטית. `Infinity` = ללא הגבלה.
 */
export const VANTIX_BUSINESS_MAX_MENU_PRODUCTS: Record<VantixBusinessPlanId, number | null> = {
  basic: null, // TODO(Ohad): מספר המוצרים המקסימלי ב-Basic
  premium: null, // TODO(Ohad): מספר המוצרים המקסימלי ב-Premium
  vip: null, // TODO(Ohad): מספר המוצרים המקסימלי ב-VIP (או Infinity)
}

export interface VantixBusinessPlan {
  id: VantixBusinessPlanId
  label: string
  description: string
  /** מחיר חודשי בתשלום חודשי, ₪ כולל מע״מ. */
  monthlyPrice: number
}

export const VANTIX_BUSINESS_PLANS: Record<VantixBusinessPlanId, VantixBusinessPlan> = {
  basic: { id: 'basic', label: 'Basic', description: 'מתחילים למכור ב-Vantix', monthlyPrice: 30 },
  premium: { id: 'premium', label: 'Premium', description: 'עסקים שרוצים לצמוח', monthlyPrice: 75 },
  vip: { id: 'vip', label: 'VIP', description: 'כל הכלים, בלי פשרות', monthlyPrice: 150 },
}

export function isVantixBusinessPlanId(raw: unknown): raw is VantixBusinessPlanId {
  return raw === 'basic' || raw === 'premium' || raw === 'vip'
}

export function isVantixBillingFrequency(raw: unknown): raw is VantixBillingFrequency {
  return raw === 'monthly' || raw === 'yearly' || raw === 'twoYear'
}

const round2 = (n: number): number => Math.round(n * 100) / 100

/**
 * המחיר החודשי שמוצג ללקוח בתדירות נתונה (שקל שלם). זה המספר שבכרטיס,
 * לא הסכום שנגבה.
 */
export function monthlyPriceFor(planId: VantixBusinessPlanId, frequency: VantixBillingFrequency): number {
  const { monthlyPrice } = VANTIX_BUSINESS_PLANS[planId]
  const { discountPercent } = VANTIX_BILLING_FREQUENCIES[frequency]
  return Math.round(monthlyPrice * (1 - discountPercent / 100))
}

/** הסכום שנגבה בפועל בעסקה אחת עבור מחזור חיוב שלם — מה שיישלח לסולק. */
export function billingAmountFor(planId: VantixBusinessPlanId, frequency: VantixBillingFrequency): number {
  return round2(monthlyPriceFor(planId, frequency) * VANTIX_BILLING_FREQUENCIES[frequency].months)
}

/** כמה חוסכים על פני כל התקופה לעומת תשלום חודשי. */
export function savingsFor(planId: VantixBusinessPlanId, frequency: VantixBillingFrequency): number {
  const { monthlyPrice } = VANTIX_BUSINESS_PLANS[planId]
  const { months } = VANTIX_BILLING_FREQUENCIES[frequency]
  return round2(monthlyPrice * months - billingAmountFor(planId, frequency))
}

/** "חיסכון של ₪X בשנה/בשנתיים" — מחרוזת null בתשלום חודשי. */
export function savingsLabelFor(planId: VantixBusinessPlanId, frequency: VantixBillingFrequency): string | null {
  if (frequency === 'monthly') return null
  const saved = savingsFor(planId, frequency)
  if (saved <= 0) return null
  return `חיסכון של ₪${saved.toLocaleString('he-IL')} ${frequency === 'yearly' ? 'בשנה' : 'בשנתיים'}`
}

/** תווית הכפתור/הבורר: "חיסכון 20%" וכו'. */
export function discountBadgeFor(frequency: VantixBillingFrequency): string | null {
  const pct = VANTIX_BILLING_FREQUENCIES[frequency].discountPercent
  return pct > 0 ? `חיסכון ${pct}%` : null
}

// ---------------------------------------------------------------------------
// תוכן המסלולים (טיוטה — Ohad יעדכן). נתונים בלבד, בלי לוגיקה בתצוגה.
// ---------------------------------------------------------------------------

/** "עד X מוצרים בתפריט" רק כשנבחר מספר; אחרת ניסוח יחסי. */
export function menuProductsFeatureText(planId: VantixBusinessPlanId): string {
  const max = VANTIX_BUSINESS_MAX_MENU_PRODUCTS[planId]
  if (max === Infinity) return 'מוצרים בתפריט ללא הגבלה'
  if (typeof max === 'number' && Number.isFinite(max) && max > 0) {
    return `עד ${max.toLocaleString('he-IL')} מוצרים בתפריט`
  }
  switch (planId) {
    case 'basic':
      return 'מספר מוצרים מוגבל בתפריט'
    case 'premium':
      return 'מספר מוצרים גדול יותר בתפריט'
    case 'vip':
      return 'מספר המוצרים הגבוה ביותר בתפריט'
  }
}

/** טקסט קידום ה-SEO לעמוד העסק ב-Vantix: בסיסי ב-Basic, מורחב ב-Premium ו-VIP. */
export const SEO_PROMOTION_TEXT: Record<VantixBusinessPlanId, string> = {
  basic: 'קידום SEO בסיסי לעמוד העסק ב-Vantix',
  premium: 'קידום SEO מורחב לעמוד העסק ב-Vantix',
  vip: 'קידום SEO מורחב לעמוד העסק ב-Vantix',
}

/**
 * רשימת היתרונות לכל מסלול, לפי הסדר שבו הם מוצגים בכרטיס.
 * TODO(Ohad): הניסוח והחלוקה בין המסלולים טיוטה לפי השיחה, לא סופיים.
 */
export function featuresFor(planId: VantixBusinessPlanId): string[] {
  switch (planId) {
    case 'basic':
      return ['עמלת סליקה מופחתת', menuProductsFeatureText('basic'), SEO_PROMOTION_TEXT.basic]
    case 'premium':
      return [
        'עמלת סליקה נמוכה יותר',
        menuProductsFeatureText('premium'),
        SEO_PROMOTION_TEXT.premium,
        'התראות פוש בסיסיות ללקוחות הקצה',
        'דוחות מכירות בסיסיים',
      ]
    case 'vip':
      return [
        'העמלה הנמוכה ביותר על סליקה',
        menuProductsFeatureText('vip'),
        SEO_PROMOTION_TEXT.vip,
        'דוחות מלאים',
        'מיקום מועדף בחיפוש',
        'תמיכה בריבוי סניפים',
        'גישה לרשימת המועדפים של הלקוחות',
      ]
  }
}

/** תא בטבלת ההשוואה: טקסט, או true/false (וי / מקף). */
export type ComparisonCell = string | boolean

export interface PlanComparisonRow {
  id: string
  label: string
  cells: Record<VantixBusinessPlanId, ComparisonCell>
}

/**
 * טבלת השוואה בין המסלולים (טיוטה, אותו תוכן כמו `featuresFor`).
 * TODO(Ohad): לעדכן יחד עם `featuresFor`.
 */
export const VANTIX_BUSINESS_COMPARISON_ROWS: PlanComparisonRow[] = [
  {
    id: 'fee',
    label: 'עמלת סליקה',
    cells: { basic: 'מופחתת', premium: 'נמוכה יותר', vip: 'הנמוכה ביותר' },
  },
  {
    id: 'products',
    label: 'מוצרים בתפריט',
    cells: {
      basic: 'מוגבל',
      premium: 'גדול יותר',
      vip: 'הגבוה ביותר',
    },
  },
  {
    id: 'seo',
    label: 'קידום SEO לעמוד העסק ב-Vantix',
    cells: { basic: 'בסיסי', premium: 'מורחב', vip: 'מורחב' },
  },
  { id: 'push', label: 'התראות פוש ללקוחות הקצה', cells: { basic: false, premium: 'בסיסיות', vip: true } },
  { id: 'reports', label: 'דוחות מכירות', cells: { basic: false, premium: 'בסיסיים', vip: 'מלאים' } },
  { id: 'placement', label: 'מיקום מועדף בחיפוש', cells: { basic: false, premium: false, vip: true } },
  { id: 'branches', label: 'ריבוי סניפים', cells: { basic: false, premium: false, vip: true } },
  { id: 'favorites', label: 'גישה לרשימת המועדפים של הלקוחות', cells: { basic: false, premium: false, vip: true } },
]

/** שאלות נפוצות בתחתית הדף. TODO(Ohad): ניסוח טיוטה. */
export const VANTIX_BUSINESS_FAQ: { q: string; a: string }[] = [
  {
    q: 'מה כולל המנוי?',
    a: 'המנוי מאפשר לך למכור ללקוחות הקצה של Vantix: תפריט משלך, קבלת הזמנות, סליקה וקידום SEO לעמוד העסק. ככל שהמסלול גבוה יותר העמלה נמוכה יותר ונפתחים עוד כלים.',
  },
  {
    q: 'כמה זה עולה, והאם המחירים כוללים מע״מ?',
    a: 'כל המחירים בדף כוללים מע״מ. בתשלום שנתי או דו שנתי מוצג המחיר החודשי המופחת, והחיוב בפועל הוא עבור כל התקופה מראש בעסקה אחת.',
  },
  {
    q: 'אפשר לעבור בין מסלולים או לבטל?',
    a: 'תנאי המעבר בין מסלולים והביטול יפורסמו כאן לפני ההשקה.', // TODO(Ohad): מדיניות שדרוג/ביטול
  },
  {
    q: 'מה קורה לתפריט אם אין לי מנוי פעיל?',
    a: 'תפריט שכבר נוצר נשאר ואפשר להמשיך לערוך אותו. מנוי פעיל נדרש כדי ליצור תפריט חדש.',
  },
]
