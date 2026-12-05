/**
 * תוכן סטטי שזחלנים רואים ב-/restaurants/<slug> לפני ש-React מחליף אותו בתפריט החי.
 * מוזרק לתוך #root בלבד, באותו דפוס של דף הנחיתה (בלי regex על </div>).
 */
import { APP_DISPLAY_NAME } from '../constants/app'
import {
  type AssignedSlug,
  type ListingForSeo,
  cityFromAddress,
  foodLabels,
  kitchenLabel,
} from './businessSeo'

export function BusinessMenuSeoView({
  listing,
  assigned,
  imageUrl,
}: {
  listing: ListingForSeo
  assigned: AssignedSlug
  imageUrl: string
}) {
  const city = cityFromAddress(listing.pickupAddress)
  const cuisine = kitchenLabel(listing)
  const dishes = (listing.menuItemNames ?? []).filter(Boolean).slice(0, 12)
  const foods = foodLabels(listing)
  const tags = [cuisine, ...foods].filter(Boolean)

  return (
    <main
      data-seo-prerender="menu"
      lang="he"
      dir="rtl"
      className="vx-menu-seo mx-auto max-w-lg bg-vantix-surface px-4 py-8 text-vantix-fg"
    >
      <p className="text-sm text-vantix-fg-muted">
        <a href="/" className="text-vantix-cyan hover:underline">
          {APP_DISPLAY_NAME}
        </a>
        {' · '}
        <a href="/restaurants/" className="text-vantix-cyan hover:underline">
          מסעדות
        </a>
        {city ? <span> · {city}</span> : null}
      </p>
      <div className="mt-6 flex items-center gap-4">
        <img
          src={imageUrl}
          alt={listing.businessName}
          width={96}
          height={96}
          className="h-24 w-24 rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold leading-tight">{listing.businessName}</h1>
          {city ? <p className="mt-1 text-vantix-fg-muted">תפריט משלוחים ב{city}</p> : (
            <p className="mt-1 text-vantix-fg-muted">תפריט משלוחים</p>
          )}
        </div>
      </div>
      {tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-vantix-cyan/20 bg-vantix-surface-raised px-3 py-1 text-sm"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      {listing.pickupAddress ? (
        <p className="mt-4 text-sm text-vantix-fg-muted">{listing.pickupAddress}</p>
      ) : null}
      {dishes.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-lg font-semibold">מה בתפריט</h2>
          <ul className="mt-3 list-disc pr-5 text-vantix-fg">
            {dishes.map((name) => (
              <li key={name} className="mb-1">
                {name}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <p className="mt-8">
        <a
          href={assigned.path}
          className="inline-block rounded-xl bg-vantix-cyan px-4 py-2 font-semibold text-white"
        >
          לתפריט המלא ולהזמנה
        </a>
      </p>
    </main>
  )
}
