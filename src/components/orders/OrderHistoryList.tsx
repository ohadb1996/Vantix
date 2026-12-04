import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Coins, Loader2, UtensilsCrossed } from 'lucide-react'
import { getMyOrders } from '../../services/orderService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/app'
import { formatShekel } from '../../utils/currency'
import { orderCashbackCredited } from '../../utils/walletDisplay'

const statusLabels: Record<string, string> = {
  new: 'הזמנה חדשה',
  accepted: 'אושרה על ידי העסק',
  delivery_created: 'משלוח נוצר',
  cancelled: 'בוטלה',
  completed: 'הושלמה',
}

/** רשימת הזמנות של המשתמש המחובר (created_by_uid). משמשת את מסך ההזמנות ואת הארנק. */
export function OrderHistoryList({ limit }: { limit?: number }) {
  const { authUser: user } = useAuth()

  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['myOrders', user?.uid],
    queryFn: () => (user?.uid ? getMyOrders(user.uid) : Promise.resolve([])),
    enabled: !!user?.uid,
  })

  return (
    <>
    {isLoading && (
      <div className="flex items-center justify-center gap-2 py-12 text-vantix-fg-muted">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span>טוען הזמנות...</span>
      </div>
    )}

    {error && (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
        לא ניתן לטעון את ההזמנות. ייתכן שנדרש אינדקס ב-Firebase (Orders, created_by_uid).
      </div>
    )}

    {!isLoading && !error && (!orders || orders.length === 0) && (
      <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-vantix-cyan/25 bg-vantix-surface-raised p-12 text-center">
        <UtensilsCrossed className="h-14 w-14 text-vantix-cyan/50" />
        <p className="text-vantix-fg-muted">עדיין אין הזמנות</p>
        <p className="text-sm text-vantix-fg-subtle">ההזמנות שתבצע יופיעו כאן</p>
        <Link
          to={ROUTES.RESTAURANTS}
          className="rounded-xl bg-vantix-orange dark:bg-vantix-cyan px-6 py-3 font-semibold text-white dark:text-black hover:brightness-110"
        >
          לגלות מסעדות
        </Link>
      </div>
    )}

    {!isLoading && !error && orders && orders.length > 0 && (
      <ul className="space-y-4">
        {(limit ? orders.slice(0, limit) : orders).map((order) => {
          const total = order.items?.reduce((s, i) => s + i.price * i.quantity, 0) ?? 0
          const name = order.business_name?.trim() || 'עסק'
          const cashback = orderCashbackCredited(order)
          const date = order.createdAt
            ? new Date(order.createdAt).toLocaleDateString('he-IL', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : '—'
          return (
            <li
              key={order.orderId || order.createdAt || Math.random()}
              className="rounded-2xl border border-vantix-cyan/20 bg-vantix-surface-raised p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-vantix-fg">{name}</p>
                  <p className="text-sm text-vantix-fg-subtle">{date}</p>
                </div>
                <div className="text-left">
                  <p className="font-bold text-vantix-cyan">₪{total.toFixed(2)}</p>
                  <p className="text-xs text-vantix-fg-subtle">
                    {statusLabels[order.status] || order.status}
                  </p>
                </div>
              </div>
              {cashback > 0 ? (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <Coins className="h-3.5 w-3.5" aria-hidden />
                  קאשבק {formatShekel(cashback)} זוכה לארנק
                </p>
              ) : null}
              {order.items?.length ? (
                <p className="mt-2 text-sm text-vantix-fg-muted truncate">
                  {order.items.map((i) => `${i.name} × ${i.quantity}`).join(' • ')}
                </p>
              ) : null}
              <Link
                to={order.orderId ? ROUTES.ORDER_TRACKING(order.orderId) : ROUTES.ORDERS}
                className="mt-3 inline-block text-sm font-medium text-vantix-cyan hover:underline"
              >
                מעקב אחרי ההזמנה
              </Link>
              <Link
                to={ROUTES.RESTAURANT_MENU(order.business_id)}
                className="mt-1 mr-4 inline-block text-sm text-vantix-fg-subtle hover:text-vantix-cyan hover:underline"
              >
                להזמין שוב
              </Link>
            </li>
          )
        })}
      </ul>
    )}
    </>
  )
}
