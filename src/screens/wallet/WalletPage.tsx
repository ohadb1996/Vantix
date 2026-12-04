import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, History, Receipt, Wallet } from 'lucide-react'
import { useWalletTransactions } from '../../hooks/useWalletBalance'
import { WalletBalanceCard } from '../../components/wallet/WalletBalanceCard'
import { WalletTransactionsList } from '../../components/wallet/WalletTransactionsList'
import { PartnerPerksList } from '../../components/wallet/PartnerPerksList'
import { OrderHistoryList } from '../../components/orders/OrderHistoryList'
import { ROUTES } from '../../constants/app'
import {
  filterWalletTransactions,
  summarizeWalletTransactions,
  type WalletTxFilter,
} from '../../utils/walletDisplay'

type TabId = 'activity' | 'orders' | 'perks'

const TABS: { id: TabId; label: string; icon: typeof Wallet }[] = [
  { id: 'activity', label: 'קאשבק ותנועות', icon: History },
  { id: 'orders', label: 'הזמנות', icon: Receipt },
  { id: 'perks', label: 'הטבות', icon: Gift },
]

const FILTERS: { id: WalletTxFilter; label: string }[] = [
  { id: 'all', label: 'הכול' },
  { id: 'cashback', label: 'קאשבק בלבד' },
]

/** "הארנק שלי" — ללקוחות רשומים בלבד (RegisteredGuard בנתיב). */
export const WalletPage = () => {
  const [tab, setTab] = useState<TabId>('activity')
  const [filter, setFilter] = useState<WalletTxFilter>('all')
  const { data: transactions = [], isLoading: txLoading } = useWalletTransactions(100)

  const txSummary = useMemo(() => summarizeWalletTransactions(transactions), [transactions])
  const visibleTx = useMemo(() => filterWalletTransactions(transactions, filter), [transactions, filter])

  return (
    <div className="space-y-5 pb-10" dir="rtl">
      <header className="border-b border-vantix-cyan/20 pb-4">
        <h1 className="flex items-center justify-start gap-2 font-display text-2xl text-vantix-fg">
          <Wallet className="h-6 w-6 text-vantix-cyan" />
          הארנק שלי
        </h1>
      </header>

      <WalletBalanceCard txSummary={txSummary} />

      <div role="tablist" aria-label="תצוגות ארנק" className="flex gap-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'border-vantix-cyan bg-vantix-cyan/10 text-vantix-cyan'
                  : 'border-vantix-cyan/15 text-vantix-fg-muted hover:text-vantix-fg'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </button>
          )
        })}
      </div>

      {tab === 'activity' && (
        <section role="tabpanel" className="space-y-3">
          <div className="flex gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  filter === f.id
                    ? 'border-vantix-cyan bg-vantix-cyan/10 text-vantix-cyan'
                    : 'border-vantix-cyan/15 text-vantix-fg-muted'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <WalletTransactionsList transactions={visibleTx} loading={txLoading} filter={filter} />
        </section>
      )}

      {tab === 'orders' && (
        <section role="tabpanel" className="space-y-3">
          <OrderHistoryList />
        </section>
      )}

      {tab === 'perks' && (
        <section role="tabpanel" className="space-y-3">
          <p className="text-sm text-vantix-fg-muted">
            עסקים שמחזירים לך קאשבק לארנק אחרי כל הזמנה שנמסרה.
          </p>
          <PartnerPerksList />
          <Link
            to={ROUTES.RESTAURANTS}
            className="block text-center text-sm font-medium text-vantix-cyan hover:underline"
          >
            לכל המסעדות
          </Link>
        </section>
      )}
    </div>
  )
}
