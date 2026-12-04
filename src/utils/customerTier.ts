/**
 * רמות לקוח ב-Vantix: אורח / לקוח רשום.
 * לוגיקה טהורה (בלי Firebase) כדי שאפשר יהיה לבדוק אותה ולשתף אותה.
 *
 * אורח = לא מחובר, או משתמש אנונימי של Firebase.
 * לקוח רשום = משתמש מחובר עם חשבון אמיתי (אימייל / Google / טלפון).
 */

export type CustomerTier = 'guest' | 'registered'

/** תת-קבוצה מינימלית של firebase User */
export type TierUserLike = { uid?: string | null; isAnonymous?: boolean | null } | null | undefined

/**
 * האם מותר לאורח (ללא חשבון) להשלים הזמנה.
 * פעיל (feat/guest-checkout): אורח נכנס עם Firebase Anonymous Auth בפתיחת מסך התשלום,
 * משלם תשלום חד-פעמי בלבד, והשרת לא מזכה קאשבק לאורחים.
 * דורש: ספק "Anonymous" פעיל ב-Firebase Auth + פריסת הפונקציות מהענף התואם ב-maxDelivery-partners.
 * ראו docs/guest-checkout.md.
 */
export const GUEST_CHECKOUT_ENABLED = true

export function getCustomerTier(user: TierUserLike): CustomerTier {
  if (!user || !user.uid) return 'guest'
  return user.isAnonymous === true ? 'guest' : 'registered'
}

export function isRegisteredCustomer(user: TierUserLike): boolean {
  return getCustomerTier(user) === 'registered'
}

export type CustomerCapabilities = {
  tier: CustomerTier
  /** גלישה בתפריטים ובעגלה */
  canBrowse: boolean
  /** השלמת הזמנה (checkout) */
  canOrder: boolean
  /** מסך "הארנק שלי": יתרה, קאשבק, היסטוריה, הטבות */
  canViewWallet: boolean
  /** תשלום מיתרת הארנק */
  canPayWithWallet: boolean
  /** צבירת קאשבק על הזמנה */
  earnsCashback: boolean
  /** שמירת פרטים/כרטיסים לפעם הבאה (אורח: תשלום חד-פעמי בלבד) */
  canSavePaymentMethods: boolean
}

export function getCustomerCapabilities(
  user: TierUserLike,
  options: { guestCheckoutEnabled?: boolean } = {},
): CustomerCapabilities {
  const tier = getCustomerTier(user)
  const registered = tier === 'registered'
  const guestCheckout = options.guestCheckoutEnabled ?? GUEST_CHECKOUT_ENABLED
  return {
    tier,
    canBrowse: true,
    canOrder: registered || guestCheckout,
    canViewWallet: registered,
    canPayWithWallet: registered,
    earnsCashback: registered,
    canSavePaymentMethods: registered,
  }
}

/** סוגי תשלום בצ'קאאוט. אורח: חד-פעמי בלבד — בלי יתרת ארנק (ובלי כרטיס שמור). */
export const REGISTERED_PAYMENT_TYPES = ['wallet_balance', 'gpay', 'apay', 'crypto', 'cash', 'credit'] as const
export const GUEST_PAYMENT_TYPES = ['gpay', 'apay', 'crypto', 'cash', 'credit'] as const

export function getCheckoutPaymentTypes(tier: CustomerTier): readonly string[] {
  return tier === 'registered' ? REGISTERED_PAYMENT_TYPES : GUEST_PAYMENT_TYPES
}

export function isPaymentTypeAllowedForTier(type: string | null | undefined, tier: CustomerTier): boolean {
  return !!type && getCheckoutPaymentTypes(tier).includes(type)
}

/**
 * מפצל את משתמש ה-Firebase הנוכחי ל"לקוח רשום" ול"סשן אורח".
 * `registeredUser` — רק חשבון אמיתי (לא אנונימי); זה ה-`user` שכל ה-UI הקיים מכיר.
 * `guestSessionUser` — משתמש אנונימי (אורח שהתחיל הזמנה).
 */
export function splitAuthUser<T extends { uid?: string | null; isAnonymous?: boolean | null }>(
  authUser: T | null | undefined,
): { registeredUser: T | null; guestSessionUser: T | null } {
  if (!authUser || !authUser.uid) return { registeredUser: null, guestSessionUser: null }
  return authUser.isAnonymous === true
    ? { registeredUser: null, guestSessionUser: authUser }
    : { registeredUser: authUser, guestSessionUser: null }
}

/**
 * האם לחיצה על מסעדה צריכה לשלוח לכניסה. כשהזמנת אורח פעילה — לעולם לא:
 * האורח נכנס ישר לתפריט ולהזמנה, וההתחברות אופציונלית.
 */
export function shouldRequireLoginForMenu(
  isLoggedIn: boolean,
  opts: { guestCheckoutEnabled?: boolean } = {},
): boolean {
  const guestCheckout = opts.guestCheckoutEnabled ?? GUEST_CHECKOUT_ENABLED
  return !isLoggedIn && !guestCheckout
}
