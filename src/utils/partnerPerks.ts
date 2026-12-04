/**
 * הטבות מעסקים שותפים לתצוגה בארנק.
 * מקור הנתונים היחיד כיום: אחוז קאשבק של העסק (VantixListings/{id}/cashback_percent),
 * שמגיע דרך useRestaurants → BusinessWithMenu.cashbackPercent. אין בנתונים קופונים/הנחות.
 */
import type { BusinessWithMenu } from '../services/orderService'

export type PartnerPerk = {
  businessId: string
  businessName: string
  logoUrl?: string
  cashbackPercent: number
  isOpenNow: boolean
}

/** עסקים עם קאשבק, פתוחים קודם, אחר כך לפי אחוז יורד ואז שם */
export function buildPartnerPerks(businesses: BusinessWithMenu[]): PartnerPerk[] {
  return businesses
    .filter((b) => typeof b.cashbackPercent === 'number' && b.cashbackPercent > 0)
    .map((b) => ({
      businessId: b.businessId,
      businessName: b.businessName,
      logoUrl: b.logoUrl,
      cashbackPercent: b.cashbackPercent as number,
      // בלי שעות פעילות מוגדרות אין לנו מידע — לא מסמנים כסגור
      isOpenNow: b.isOpenNow !== false,
    }))
    .sort(
      (a, b) =>
        Number(b.isOpenNow) - Number(a.isOpenNow) ||
        b.cashbackPercent - a.cashbackPercent ||
        a.businessName.localeCompare(b.businessName, 'he'),
    )
}
