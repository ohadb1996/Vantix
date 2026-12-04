/**
 * כללי תצוגה לפי אינדקס VantixListings בלבד.
 * אין כאן כלל מנוי — השותפים מחליטים מי נכנס לאינדקס.
 */

export function isPublishedListingRecord(raw: unknown): boolean {
  if (raw == null || typeof raw !== 'object') return false
  const itemsCount = (raw as { itemsCount?: unknown }).itemsCount
  const n = typeof itemsCount === 'number' ? itemsCount : Number(itemsCount ?? 0)
  return Number.isFinite(n) && n > 0
}

/** אינדקס שהצליח (גם ריק) גובר; null = הכשלון, מותר ליפול למקור חלופי. */
export function businessesFromListingsOrFallback<T>(
  fromIndex: T[] | null,
  fallback: T[],
): T[] {
  return fromIndex !== null ? fromIndex : fallback
}

/** מסנן תוצאות חיפוש/discovery לעסקים שמופיעים באינדקס המפורסם. */
export function filterToPublishedListingIds<T extends { businessId: string }>(
  items: T[],
  publishedIds: ReadonlySet<string>,
): T[] {
  return items.filter((item) => publishedIds.has(item.businessId))
}
