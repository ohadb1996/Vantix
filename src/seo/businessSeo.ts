/**
 * SEO לדפי התפריט הציבוריים (/restaurants/<slug>) ולרשימת העסקים (/restaurants).
 * דף גוגל = אותו נתיב תפריט שהלקוח רואה באפליקציה, לא דף שיווקי נפרד.
 * כל עסק שמפורסם ב-VantixListings ויש לו שם מקבל HTML סטטי ומקום במפת האתר.
 * הלוגו של העסק הוא תמונת השיתוף; בלי לוגו חוזרים לתמונת ברירת המחדל של Vantix.
 */
import { APP_DISPLAY_NAME, PUBLIC_APP_URL, ROUTES } from '../constants/app'
import { KITCHEN_TYPE_OPTIONS, FOOD_TYPE_OPTIONS } from '../constants/businessFilters'
import { isPublishedListingRecord } from '../services/listingVisibility'

export const MENU_PATH_PREFIX = '/restaurants'

/** ערים נפוצות לזיהוי מכתובת האיסוף (בלי להמציא עיר כשאין התאמה). */
export const KNOWN_CITIES = [
  'מודיעין מכבים רעות',
  'תל אביב יפו',
  'ראשון לציון',
  'גבעת שמואל',
  'גני תקווה',
  'פתח תקווה',
  'קרית אונו',
  'אור יהודה',
  'רמת השרון',
  'הוד השרון',
  'קרית גת',
  'רמת גן',
  'בני ברק',
  'תל אביב',
  'ירושלים',
  'הרצליה',
  'כפר סבא',
  'ראשלצ',
  'אשקלון',
  'מודיעין',
  'רחובות',
  'באר שבע',
  'כרמיאל',
  'נתניה',
  'אשדוד',
  'חולון',
  'בת ים',
  'בת-ים',
  'רעננה',
  'נצרת',
  'רמלה',
  'חיפה',
  'אילת',
  'סביון',
  'יהוד',
  'לוד',
  'עכו',
] as const

export type ListingForSeo = {
  businessId: string
  businessName: string
  logoUrl?: string
  pickupAddress?: string
  businessType?: string
  kitchen_type?: string | null
  kitchenType?: string | null
  kashrut_type?: string | null
  kashrutType?: string | null
  food_types?: string[]
  foodTypes?: string[]
  menuItemNames?: string[]
  minMenuPrice?: number
  maxMenuPrice?: number
  itemsCount?: number
  pickup_lat?: number
  pickup_lng?: number
}

export type AssignedSlug = {
  businessId: string
  slug: string
  path: string
  url: string
}

const kitchenLabelById = new Map(KITCHEN_TYPE_OPTIONS.map((o) => [o.id, o.label]))
const foodLabelById = new Map(FOOD_TYPE_OPTIONS.map((o) => [o.id, o.label]))

export function slugifySegment(raw: string): string {
  return raw
    .normalize('NFC')
    .trim()
    .replace(/[״׳'`".,]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

export function cityFromAddress(address?: string | null): string | null {
  if (!address) return null
  const cleaned = address.replace(/\s+/g, ' ').trim()
  if (!cleaned) return null

  const cities = [...KNOWN_CITIES].sort((a, b) => b.length - a.length)
  const lower = cleaned.toLowerCase()
  for (const city of cities) {
    const c = city.toLowerCase()
    if (lower.endsWith(c) || lower.endsWith(',' + c) || lower.endsWith(', ' + c)) {
      return city === 'בת-ים' ? 'בת ים' : city === 'ראשלצ' ? 'ראשון לציון' : city
    }
  }

  const comma = cleaned.split(',')
  if (comma.length >= 2) {
    const tail = comma[comma.length - 1].trim()
    if (tail && !/\d/.test(tail) && tail.length >= 2) return tail
  }
  return null
}

export function kitchenLabel(listing: ListingForSeo): string | null {
  const id = listing.kitchen_type ?? listing.kitchenType ?? null
  if (!id) return null
  return kitchenLabelById.get(id) ?? null
}

export function foodLabels(listing: ListingForSeo): string[] {
  const ids = listing.food_types ?? listing.foodTypes ?? []
  return ids.map((id) => foodLabelById.get(id) ?? id).filter(Boolean)
}

export function isSeoIndexableListing(listing: ListingForSeo | null | undefined): boolean {
  if (!listing?.businessId) return false
  if (!isPublishedListingRecord(listing)) return false
  // כל עסק מפורסם עם שם מקבל דף. בלי לוגו, תמונת השיתוף חוזרת לברירת המחדל של Vantix.
  return Boolean(listing.businessName?.trim())
}

export function baseMenuSlug(listing: ListingForSeo): string {
  const name = slugifySegment(listing.businessName || '')
  const city = slugifySegment(cityFromAddress(listing.pickupAddress) || '')
  if (city && (name === city || name.endsWith(`-${city}`) || name.includes(city))) {
    return name || city
  }
  const slug = [name, city].filter(Boolean).join('-')
  return slug || slugifySegment(listing.businessId) || 'business'
}

/** סלאגים יציבים לכל הרשימה. בהתנגשות מתווסף סיומת קצרה מזהה העסק. */
export function assignMenuSlugs(listings: ListingForSeo[]): AssignedSlug[] {
  const used = new Map<string, string>()
  const assigned: AssignedSlug[] = []
  const sorted = [...listings].sort((a, b) => a.businessId.localeCompare(b.businessId))
  for (const listing of sorted) {
    if (!listing.businessId) continue
    let slug = baseMenuSlug(listing)
    if (used.has(slug) && used.get(slug) !== listing.businessId) {
      slug = `${slug}-${slugifySegment(listing.businessId.slice(0, 6))}`
    }
    used.set(slug, listing.businessId)
    const path = `${MENU_PATH_PREFIX}/${slug}/`
    assigned.push({
      businessId: listing.businessId,
      slug,
      path,
      url: `${PUBLIC_APP_URL}${path}`,
    })
  }
  return assigned
}

export function menuPathForListing(
  listing: ListingForSeo,
  allListings: ListingForSeo[],
): string {
  const hit = assignMenuSlugs(allListings).find((s) => s.businessId === listing.businessId)
  return hit?.path ?? ROUTES.RESTAURANT_MENU(listing.businessId)
}

export function resolveMenuRouteParam(
  param: string | undefined,
  listings: ListingForSeo[] | undefined,
): { status: 'loading' | 'found' | 'missing'; businessId?: string; slug?: string; path?: string } {
  if (!param) return { status: 'missing' }
  if (!listings) return { status: 'loading' }
  const slugs = assignMenuSlugs(listings)
  const decoded = safeDecode(param)
  const byId = slugs.find((s) => s.businessId === param || s.businessId === decoded)
  if (byId) return { status: 'found', businessId: byId.businessId, slug: byId.slug, path: byId.path }
  const bySlug = slugs.find((s) => s.slug === param || s.slug === decoded)
  if (bySlug) return { status: 'found', businessId: bySlug.businessId, slug: bySlug.slug, path: bySlug.path }
  return { status: 'missing' }
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function escapeHtmlAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

export function businessPageTitle(listing: ListingForSeo): string {
  const city = cityFromAddress(listing.pickupAddress)
  if (city) return `${listing.businessName} – תפריט משלוחים ב${city} | ${APP_DISPLAY_NAME}`
  return `${listing.businessName} – תפריט משלוחים | ${APP_DISPLAY_NAME}`
}

/** כותרת לתצוגה מקדימה בשיתוף: שם העסק קודם, בלי תוספת מותג (og:site_name כבר מציג Vantix). */
export function businessOgTitle(listing: ListingForSeo): string {
  const city = cityFromAddress(listing.pickupAddress)
  return city ? `${listing.businessName} – תפריט משלוחים ב${city}` : `${listing.businessName} – תפריט משלוחים`
}

export type OgImage = { url: string; width?: number; height?: number; type?: string }

export function businessPageDescription(listing: ListingForSeo): string {
  const city = cityFromAddress(listing.pickupAddress)
  const cuisine = kitchenLabel(listing)
  const place = city ? ` ב${city}` : ''
  const kind = cuisine ? ` ${cuisine}.` : ''
  const dishes = (listing.menuItemNames ?? []).filter(Boolean).slice(0, 4)
  const dishBit = dishes.length ? ` בתפריט: ${dishes.join(', ')}.` : ''
  const text = `הזמינו מ${listing.businessName}${place} דרך ${APP_DISPLAY_NAME}.${kind} עיינו בתפריט ובמחירים והזמינו משלוח עד הבית.${dishBit}`
  return text.length <= 170 ? text : `${text.slice(0, 167)}...`
}

export function schemaTypeForListing(listing: ListingForSeo): 'Restaurant' | 'GroceryStore' | 'FoodEstablishment' {
  const t = listing.businessType ?? ''
  if (t.includes('מכולת') || t.includes('סופר')) return 'GroceryStore'
  if (t.includes('מסעדה') || t.includes('מזון')) return 'Restaurant'
  return 'FoodEstablishment'
}

export function splitAddress(listing: ListingForSeo): { street: string | null; city: string | null } {
  const city = cityFromAddress(listing.pickupAddress)
  const raw = listing.pickupAddress?.replace(/\s+/g, ' ').trim() || ''
  if (!raw) return { street: null, city }
  if (city && raw.endsWith(city)) {
    const street = raw.slice(0, raw.length - city.length).replace(/[,\s]+$/, '').trim()
    return { street: street || null, city }
  }
  return { street: raw, city }
}

export function buildRestaurantJsonLd(
  listing: ListingForSeo,
  assigned: AssignedSlug,
  imageUrl: string,
): Record<string, unknown> {
  const { street, city } = splitAddress(listing)
  const cuisine = kitchenLabel(listing)
  const type = schemaTypeForListing(listing)
  const address: Record<string, unknown> = {
    '@type': 'PostalAddress',
    addressCountry: 'IL',
  }
  if (street) address.streetAddress = street
  if (city) address.addressLocality = city

  const node: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${assigned.url}#business`,
    name: listing.businessName,
    description: businessPageDescription(listing),
    inLanguage: 'he',
    url: assigned.url,
    image: imageUrl,
    menu: assigned.url,
    parentOrganization: {
      '@type': 'Organization',
      name: APP_DISPLAY_NAME,
      url: `${PUBLIC_APP_URL}/`,
    },
  }
  // לוגו רק כשלעסק יש לוגו משלו; בלי לוגו לא מציגים את אייקון Vantix כלוגו של העסק.
  if (listing.logoUrl?.trim()) node.logo = imageUrl
  if (street || city) node.address = address
  if (typeof listing.pickup_lat === 'number' && typeof listing.pickup_lng === 'number') {
    node.geo = {
      '@type': 'GeoCoordinates',
      latitude: listing.pickup_lat,
      longitude: listing.pickup_lng,
    }
  }
  if (cuisine) node.servesCuisine = cuisine
  const kashrut = listing.kashrut_type ?? listing.kashrutType
  if (kashrut) node.keywords = kashrut
  return node
}

export function buildBusinessHead(
  listing: ListingForSeo,
  assigned: AssignedSlug,
  imageUrl: string,
  og: OgImage = { url: imageUrl },
): string {
  const title = businessPageTitle(listing)
  const ogTitle = businessOgTitle(listing)
  const description = businessPageDescription(listing)
  const jsonLd = JSON.stringify(buildRestaurantJsonLd(listing, assigned, imageUrl)).replace(/</g, '\\u003c')
  const esc = escapeHtmlAttr
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(assigned.url)}" />`,
    `<meta property="og:type" content="restaurant" />`,
    `<meta property="og:url" content="${esc(assigned.url)}" />`,
    `<meta property="og:site_name" content="${APP_DISPLAY_NAME}" />`,
    `<meta property="og:locale" content="he_IL" />`,
    `<meta property="og:title" content="${esc(ogTitle)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(og.url)}" />`,
    `<meta property="og:image:secure_url" content="${esc(og.url)}" />`,
    ...(og.type ? [`<meta property="og:image:type" content="${og.type}" />`] : []),
    ...(og.width && og.height
      ? [
          `<meta property="og:image:width" content="${og.width}" />`,
          `<meta property="og:image:height" content="${og.height}" />`,
        ]
      : []),
    `<meta property="og:image:alt" content="${esc(listing.businessName)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(og.url)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ')
}


export const RESTAURANTS_INDEX_PATH = `${MENU_PATH_PREFIX}/`
export const RESTAURANTS_INDEX_URL = `${PUBLIC_APP_URL}${RESTAURANTS_INDEX_PATH}`

export function uniqueCities(listings: ListingForSeo[]): string[] {
  const seen = new Set<string>()
  const cities: string[] = []
  for (const listing of listings) {
    const city = cityFromAddress(listing.pickupAddress)
    if (!city || seen.has(city)) continue
    seen.add(city)
    cities.push(city)
  }
  return cities
}

export function restaurantsIndexTitle(): string {
  return `מסעדות ומשלוחי אוכל | ${APP_DISPLAY_NAME}`
}

export function restaurantsIndexDescription(listings: ListingForSeo[]): string {
  const cities = uniqueCities(listings)
  const place =
    cities.length === 1
      ? ` ב${cities[0]}`
      : cities.length === 2
        ? ` ב${cities[0]} וב${cities[1]}`
        : cities.length > 2
          ? ` ב${cities.slice(0, -1).join(', ')} וב${cities[cities.length - 1]}`
          : ''
  const text = `עיינו במסעדות ובתי עסק${place} ב-${APP_DISPLAY_NAME}, פתחו תפריטים והזמינו משלוחי אוכל עד הבית.`
  return text.length <= 170 ? text : `${text.slice(0, 167)}...`
}

export function buildRestaurantsIndexJsonLd(
  listings: ListingForSeo[],
  assignedById: Map<string, AssignedSlug>,
): Record<string, unknown> {
  const elements = listings
    .map((listing, i) => {
      const assigned = assignedById.get(listing.businessId)
      if (!assigned) return null
      return {
        '@type': 'ListItem',
        position: i + 1,
        name: listing.businessName,
        url: assigned.url,
      }
    })
    .filter(Boolean)
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${RESTAURANTS_INDEX_URL}#page`,
    name: restaurantsIndexTitle(),
    url: RESTAURANTS_INDEX_URL,
    inLanguage: 'he',
    isPartOf: { '@type': 'WebSite', name: APP_DISPLAY_NAME, url: `${PUBLIC_APP_URL}/` },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: elements,
    },
  }
}

export function buildRestaurantsIndexHead(
  listings: ListingForSeo[],
  assignedById: Map<string, AssignedSlug>,
  imageUrl: string,
): string {
  const title = restaurantsIndexTitle()
  const description = restaurantsIndexDescription(listings)
  const jsonLd = JSON.stringify(buildRestaurantsIndexJsonLd(listings, assignedById)).replace(/</g, '\\u003c')
  const esc = escapeHtmlAttr
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(RESTAURANTS_INDEX_URL)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${esc(RESTAURANTS_INDEX_URL)}" />`,
    `<meta property="og:site_name" content="${APP_DISPLAY_NAME}" />`,
    `<meta property="og:locale" content="he_IL" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:image" content="${esc(imageUrl)}" />`,
    `<meta property="og:image:alt" content="${esc(title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${esc(imageUrl)}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ')
}
