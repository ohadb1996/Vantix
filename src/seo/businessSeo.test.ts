import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { BusinessMenuSeoView } from './BusinessMenuSeoView'
import { RestaurantsIndexSeoView } from './RestaurantsIndexSeoView'
import {
  assignMenuSlugs,
  baseMenuSlug,
  buildBusinessHead,
  buildRestaurantJsonLd,
  businessPageDescription,
  cityFromAddress,
  isSeoIndexableListing,
  menuPathForListing,
  resolveMenuRouteParam,
  slugifySegment,
  buildRestaurantsIndexHead,
  restaurantsIndexDescription,
  RESTAURANTS_INDEX_URL,
  type ListingForSeo,
} from './businessSeo'

const komal: ListingForSeo = {
  businessId: 'abc123aaaaaaaaaaaaaaaaaaaaaa',
  businessName: 'קומל פתח תקווה',
  logoUrl: 'https://firebasestorage.googleapis.com/v0/b/maxdeliveries.appspot.com/o/logo.webp?token=x',
  pickupAddress: 'תוצרת הארץ 2, פתח תקווה',
  businessType: 'מסעדה',
  kitchen_type: 'mexican',
  itemsCount: 64,
  menuItemNames: ['טאקו', 'בוריטו', 'נאצ\'וס'],
  pickup_lat: 32.08,
  pickup_lng: 34.88,
}

const noLogo: ListingForSeo = {
  businessId: 'def123aaaaaaaaaaaaaaaaaaaaaa',
  businessName: 'שיפודי התקווה',
  pickupAddress: 'בן ציון גליס 4, פתח תקווה',
  itemsCount: 13,
  menuItemNames: ['שיפוד'],
}

describe('city and slug', () => {
  it('reads the city from a comma address and from a trailing city name', () => {
    expect(cityFromAddress('הירקונים 43, פתח תקווה')).toBe('פתח תקווה')
    expect(cityFromAddress('אורנים 1, גבעת שמואל')).toBe('גבעת שמואל')
    expect(cityFromAddress('רחוב הפרסה 7 הרצליה')).toBe('הרצליה')
    expect(cityFromAddress('שחם  30 פתח תקווה')).toBe('פתח תקווה')
    expect(cityFromAddress('רחוב בלי עיר 12')).toBeNull()
  })

  it('builds a readable Hebrew slug from name and city', () => {
    expect(slugifySegment("פאפא ג׳ונס פ״ת")).toBe('פאפא-גונס-פת')
    expect(baseMenuSlug(komal)).toBe('קומל-פתח-תקווה')
  })

  it('resolves collisions with a short id suffix and keeps paths under /restaurants', () => {
    const twin: ListingForSeo = { ...komal, businessId: 'zzz123aaaaaaaaaaaaaaaaaaaaaa' }
    const slugs = assignMenuSlugs([komal, twin])
    expect(slugs).toHaveLength(2)
    expect(new Set(slugs.map((s) => s.slug)).size).toBe(2)
    expect(slugs.every((s) => s.path.startsWith('/restaurants/'))).toBe(true)
    expect(slugs.some((s) => s.slug.startsWith('קומל-פתח-תקווה-'))).toBe(true)
  })
})

describe('indexability', () => {
  it('indexes every published listing that has a name, with or without a logo', () => {
    expect(isSeoIndexableListing(komal)).toBe(true)
    expect(isSeoIndexableListing(noLogo)).toBe(true)
    expect(isSeoIndexableListing({ ...komal, logoUrl: '  ' })).toBe(true)
    expect(isSeoIndexableListing({ ...komal, itemsCount: 0 })).toBe(false)
    expect(isSeoIndexableListing({ ...komal, businessName: ' ' })).toBe(false)
  })
})

describe('route resolve', () => {
  it('finds a business by slug or by id, and is missing for unpublished-only params when not in the list', () => {
    const listings = [komal, noLogo]
    const slug = assignMenuSlugs(listings).find((s) => s.businessId === komal.businessId)!.slug
    expect(resolveMenuRouteParam(slug, listings).businessId).toBe(komal.businessId)
    expect(resolveMenuRouteParam(komal.businessId, listings).path).toBe(`/restaurants/${slug}/`)
    expect(resolveMenuRouteParam('does-not-exist', listings).status).toBe('missing')
    expect(resolveMenuRouteParam(slug, undefined).status).toBe('loading')
    expect(menuPathForListing(komal, listings)).toBe(`/restaurants/${slug}/`)
  })
})

describe('head and prerender body', () => {
  it('emits title, canonical, logo image, Restaurant JSON-LD, and no invented ratings or phone', () => {
    const assigned = assignMenuSlugs([komal])[0]
    const image = 'https://vantix.web.app/assets/business-logos/komal.webp'
    const og = { url: 'https://vantix.web.app/assets/business-logos/komal-og.jpg', width: 1200, height: 630, type: 'image/jpeg' }
    const head = buildBusinessHead(komal, assigned, image, og)
    expect(head).toContain(`og:image" content="${og.url}"`)
    expect(head).toContain('og:image:width" content="1200"')
    expect(head).toContain('og:title" content="קומל פתח תקווה – תפריט משלוחים בפתח תקווה"')
    expect(head).toContain(`<link rel="canonical" href="${assigned.url}" />`)
    expect(head).toContain('קומל פתח תקווה')
    expect(head).toContain('פתח תקווה')
    expect(businessPageDescription(komal).length).toBeLessThanOrEqual(170)

    const ld = buildRestaurantJsonLd(komal, assigned, image)
    expect(ld['@type']).toBe('Restaurant')
    expect(ld.logo).toBe(image)
    expect(ld.image).toBe(image)
    expect(ld.description).toBe(businessPageDescription(komal))
    expect(ld.menu).toBe(assigned.url)
    expect(ld.url).toBe(assigned.url)
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|ratingValue|reviewCount|telephone/)
    expect(JSON.stringify(ld)).not.toMatch(/AIza|apiKey/)

    const html = renderToStaticMarkup(
      createElement(BusinessMenuSeoView, { listing: komal, assigned, imageUrl: image }),
    )
    expect(html).toContain('<h1')
    expect(html).toContain('קומל פתח תקווה')
    expect(html).toContain('טאקו')
    expect(html).toContain(`href="${assigned.path}"`)
    expect(html).toContain('data-seo-prerender="menu"')
    expect(html).toContain('href="/restaurants/"')
    expect(html).not.toMatch(/AIza|apiKey/)
  })

  it('uses GroceryStore for a supermarket listing', () => {
    const shop: ListingForSeo = {
      ...komal,
      businessName: 'שדות',
      businessType: 'מכולת / סופרמרקט',
    }
    const assigned = assignMenuSlugs([shop])[0]
    expect(buildRestaurantJsonLd(shop, assigned, 'https://example.com/l.webp')['@type']).toBe('GroceryStore')
  })
})

describe('restaurants index', () => {
  it('emits a CollectionPage with ItemList, canonical /restaurants, and city groups', () => {
    const herzliya: ListingForSeo = {
      ...komal,
      businessId: 'shop123aaaaaaaaaaaaaaaaaaaaaa',
      businessName: 'שדות בית לפירות וירקות',
      pickupAddress: 'רחוב הפרסה 7 הרצליה',
      businessType: 'מכולת / סופרמרקט',
    }
    const slugs = assignMenuSlugs([komal, herzliya])
    const assignedById = new Map(slugs.map((s) => [s.businessId, s]))
    const image = 'https://vantix.web.app/assets/landing/vantix-og-1200x630-v1.jpg'
    const head = buildRestaurantsIndexHead([komal, herzliya], assignedById, image)
    expect(head).toContain(`<link rel="canonical" href="${RESTAURANTS_INDEX_URL}" />`)
    expect(head).toContain('מסעדות ומשלוחי אוכל')
    expect(restaurantsIndexDescription([komal, herzliya])).toContain('פתח תקווה')
    expect(restaurantsIndexDescription([komal, herzliya])).toContain('הרצליה')

    const m = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    const ld = JSON.parse(m![1])
    expect(ld['@type']).toBe('CollectionPage')
    expect(ld.mainEntity['@type']).toBe('ItemList')
    expect(ld.mainEntity.itemListElement).toHaveLength(2)
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|ratingValue|telephone/)

    const html = renderToStaticMarkup(
      createElement(RestaurantsIndexSeoView, {
        items: [
          { listing: komal, assigned: assignedById.get(komal.businessId)!, imageUrl: image },
          { listing: herzliya, assigned: assignedById.get(herzliya.businessId)!, imageUrl: image },
        ],
      }),
    )
    expect(html).toContain('<h1')
    expect(html).toContain('פתח תקווה')
    expect(html).toContain('הרצליה')
    expect(html).toContain('קומל פתח תקווה')
    expect(html).toContain(`href="${assignedById.get(komal.businessId)!.path}"`)
    expect(html).toContain('data-seo-prerender="restaurants"')
  })
})
