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
 * כבוי כרגע: התשלום והעברת ההזמנה דורשים משתמש מחובר (callables + כללי RTDB),
 * ולכן "הזמנה כאורח" דורשת Anonymous Auth + החלטה בשרת שלא מזכים קאשבק לאורחים.
 * ראו docs/customer-wallet-ux.md.
 */
export const GUEST_CHECKOUT_ENABLED = false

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
  }
}
