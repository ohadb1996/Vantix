import type { VantixBillingFrequency, VantixBusinessPlanId } from '../shared/vantixBusinessPlans'

/**
 * רכישת מנוי "Vantix לעסקים" — STUB.
 *
 * אין עדיין backend לרכישה, ולכן הפונקציה הזאת זורקת `VantixSubscriptionBackendNotReadyError`
 * ואיננה מבצעת שום קריאת רשת / כתיבה. הכפתור בדף קורא לה, כך שחיבור ה-backend
 * הוא החלפת גוף הפונקציה הזאת בלבד.
 *
 * מה צריך בצד השרת (לא נבנה כאן, אין פריסת פונקציות בענף הזה) — ראו
 * `docs/vantix-business-subscription.md`:
 *  - callable/HTTP `createVantixBusinessSubscriptionPaymentLink` שמחשב את הסכום בשרת
 *    (`billingAmountFor` מ-`src/shared/vantixBusinessPlans.ts`; לא סומכים על `amount` מהלקוח),
 *    מאמת שה-uid הוא בעל העסק, ומחזיר `{ paymentUrl }` של הסולק.
 *  - webhook שאחרי אישור תשלום כותב `Businesses/{id}/vantixSubscription`.
 */
export class VantixSubscriptionBackendNotReadyError extends Error {
  constructor() {
    super('Vantix business subscription checkout backend is not implemented yet')
    this.name = 'VantixSubscriptionBackendNotReadyError'
  }
}

export interface VantixSubscriptionCheckoutRequest {
  planId: VantixBusinessPlanId
  frequency: VantixBillingFrequency
  /** מזהה העסק (= uid בעל העסק). מגיע מהפניית ה-gate באפליקציית העסקים (`?businessId=`). */
  businessId?: string | null
}

export async function startVantixSubscriptionCheckout(
  request: VantixSubscriptionCheckoutRequest,
): Promise<{ paymentUrl: string }> {
  void request
  // TODO(backend): להחליף בקריאה ל-createVantixBusinessSubscriptionPaymentLink (ראו JSDoc למעלה).
  throw new VantixSubscriptionBackendNotReadyError()
}
