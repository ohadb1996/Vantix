/**
 * בקשת ביקורת בגוגל אחרי משלוח – עותק מסונכרן של maxDelivery-partners/shared/googleReview.ts.
 * חוקי גוגל: בלי תגמול ובלי סינון לקוחות מרוצים – כל לקוח שהזמנתו נמסרה מקבל אותה בקשה.
 */

/** שדה ב-Businesses/{id} שבו העסק שומר את ה-Place ID שלו בגוגל. */
export const GOOGLE_PLACE_ID_FIELD = 'google_place_id'

const GOOGLE_WRITE_REVIEW_URL = 'https://search.google.com/local/writereview'

const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,200}$/

export function normalizeGooglePlaceId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const v = raw.trim()
  return PLACE_ID_PATTERN.test(v) ? v : null
}

export function buildGoogleReviewUrl(placeId: unknown): string | null {
  const id = normalizeGooglePlaceId(placeId)
  return id ? `${GOOGLE_WRITE_REVIEW_URL}?placeid=${encodeURIComponent(id)}` : null
}

export function isOrderDeliveredForReview(
  orderStatus?: string | null,
  deliveryStatus?: string | null
): boolean {
  if (orderStatus === 'cancelled' || deliveryStatus === 'cancelled') return false
  return deliveryStatus === 'delivered' || orderStatus === 'completed'
}

export function resolveGoogleReviewRequest(input: {
  orderStatus?: string | null
  deliveryStatus?: string | null
  placeId?: unknown
}): string | null {
  if (!isOrderDeliveredForReview(input.orderStatus, input.deliveryStatus)) return null
  return buildGoogleReviewUrl(input.placeId)
}
