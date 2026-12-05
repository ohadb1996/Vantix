/**
 * תוכן סטטי שזחלנים רואים ב-/restaurants לפני ש-React מחליף אותו ברשימה החיה.
 * מקבץ עסקים לפי עיר ומקשר לדפי התפריט הקנוניים.
 */
import { APP_DISPLAY_NAME } from '../constants/app'
import {
  type AssignedSlug,
  type ListingForSeo,
  cityFromAddress,
  kitchenLabel,
} from './businessSeo'

export type RestaurantsIndexItem = {
  listing: ListingForSeo
  assigned: AssignedSlug
  imageUrl: string
}

function groupByCity(items: RestaurantsIndexItem[]): { city: string; items: RestaurantsIndexItem[] }[] {
  const groups = new Map<string, RestaurantsIndexItem[]>()
  const order: string[] = []
  for (const item of items) {
    const city = cityFromAddress(item.listing.pickupAddress) || 'משלוחי אוכל'
    if (!groups.has(city)) {
      groups.set(city, [])
      order.push(city)
    }
    groups.get(city)!.push(item)
  }
  return order.map((city) => ({ city, items: groups.get(city)! }))
}

export function RestaurantsIndexSeoView({ items }: { items: RestaurantsIndexItem[] }) {
  const groups = groupByCity(items)

  return (
    <main
      data-seo-prerender="restaurants"
      lang="he"
      dir="rtl"
      className="vx-restaurants-seo mx-auto max-w-lg bg-vantix-surface px-4 py-8 text-vantix-fg"
    >
      <p className="text-sm text-vantix-fg-muted">
        <a href="/" className="text-vantix-cyan hover:underline">
          {APP_DISPLAY_NAME}
        </a>
      </p>
      <h1 className="mt-6 font-display text-3xl font-semibold leading-tight">מסעדות ומשלוחי אוכל</h1>
      <p className="mt-3 text-vantix-fg-muted">עיינו בתפריטים והזמינו משלוח עד הבית.</p>
      {groups.map((group) => (
        <section key={group.city} className="mt-8">
          <h2 className="text-lg font-semibold">{group.city}</h2>
          <ul className="mt-3 space-y-3">
            {group.items.map(({ listing, assigned, imageUrl }) => {
              const cuisine = kitchenLabel(listing)
              return (
                <li key={assigned.slug}>
                  <a
                    href={assigned.path}
                    className="flex items-center gap-3 rounded-2xl border border-vantix-cyan/20 bg-vantix-surface-raised p-3"
                  >
                    <img
                      src={imageUrl}
                      alt={listing.businessName}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-xl object-cover"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold leading-tight">{listing.businessName}</span>
                      {cuisine ? (
                        <span className="mt-1 block text-sm text-vantix-fg-muted">{cuisine}</span>
                      ) : null}
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </main>
  )
}
