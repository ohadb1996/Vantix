import { History, Package } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useAuthSheet } from '../../context/AuthSheetContext'
import { OrderHistoryList } from '../../components/orders/OrderHistoryList'
import { ROUTES } from '../../constants/app'

export const OrderHistoryPage = () => {
  // כולל אורח עם סשן אנונימי — רואה את ההזמנות שביצע בסשן הזה
  const { authUser: user } = useAuth()
  const { openAuthSheet } = useAuthSheet()

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center gap-6 py-16 px-4" dir="rtl">
        <Package className="h-16 w-16 text-vantix-cyan/50" />
        <p className="text-center text-vantix-fg-muted">יש להתחבר כדי לראות היסטוריית הזמנות</p>
        <button
          type="button"
          onClick={() => openAuthSheet('login', ROUTES.ORDERS)}
          className="rounded-xl bg-vantix-orange dark:bg-vantix-cyan px-6 py-3 font-semibold text-white dark:text-black hover:brightness-110"
        >
          התחברות
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-10" dir="rtl">
      <header className="border-b border-vantix-cyan/20 pb-4">
        <h1 className="flex items-center justify-start gap-2 font-display text-2xl text-vantix-fg">
          <History className="h-6 w-6 text-vantix-cyan" />
          היסטוריית הזמנות
        </h1>
      </header>

      <OrderHistoryList />
    </div>
  )
}
