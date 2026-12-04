import { Link } from 'react-router-dom'
import { Loader2, Store } from 'lucide-react'
import { useRestaurants } from '../../hooks/useRestaurants'
import { ROUTES } from '../../constants/app'
import { buildPartnerPerks } from '../../utils/partnerPerks'
import { CashbackBadge } from '../menu/CashbackBadge'

/** הטבות זמינות: עסקים שותפים עם קאשבק (לפי VantixListings). */
export function PartnerPerksList() {
  const { data: businesses = [], isLoading } = useRestaurants()
  const perks = buildPartnerPerks(businesses)

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-vantix-cyan" />
      </div>
    )
  }

  if (perks.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-vantix-cyan/20 px-4 py-6 text-center text-sm text-vantix-fg-muted">
        כרגע אין עסקים עם הטבות פעילות. בדקו שוב בקרוב.
      </p>
    )
  }

  return (
    <ul className="space-y-2">
      {perks.map((perk) => (
        <li key={perk.businessId}>
          <Link
            to={ROUTES.RESTAURANT_MENU(perk.businessId)}
            className="flex items-center justify-between gap-3 rounded-xl border border-vantix-cyan/10 bg-vantix-surface px-3 py-3 transition hover:border-vantix-cyan/40"
          >
            <div className="flex min-w-0 items-center gap-3">
              {perk.logoUrl ? (
                <img src={perk.logoUrl} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-vantix-cyan/10">
                  <Store className="h-5 w-5 text-vantix-cyan" aria-hidden />
                </span>
              )}
              <div className="min-w-0 text-right">
                <p className="truncate text-sm font-semibold text-vantix-fg">{perk.businessName}</p>
                {!perk.isOpenNow ? <p className="text-xs text-vantix-fg-subtle">סגור כעת</p> : null}
              </div>
            </div>
            <CashbackBadge percent={perk.cashbackPercent} size="sm" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
