import { ArrowDownLeft, ArrowUpRight, Loader2 } from 'lucide-react'
import type { WalletTransaction } from '../../services/walletService'
import { formatWalletExpiryLabel, walletTransactionTypeLabel } from '../../services/walletService'
import { formatSignedShekel, formatWalletDate, type WalletTxFilter } from '../../utils/walletDisplay'

type Props = {
  transactions: WalletTransaction[]
  loading: boolean
  filter: WalletTxFilter
}

export function WalletTransactionsList({ transactions, loading, filter }: Props) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-vantix-cyan" />
      </div>
    )
  }

  if (transactions.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-vantix-cyan/20 px-4 py-6 text-center text-sm text-vantix-fg-muted">
        {filter === 'cashback'
          ? 'עדיין לא צברת קאשבק. הזמנות מעסקים עם קאשבק, אחרי שנמסרו, יזכו את הארנק.'
          : 'עדיין אין תנועות בארנק. קאשבק ממסעדות והזמנות שסופקו יופיע כאן.'}
      </p>
    )
  }

  return (
    <ul className="space-y-2">
      {transactions.map((tx) => {
        const isCredit = tx.amount > 0
        return (
          <li
            key={tx.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-vantix-cyan/10 bg-vantix-surface px-3 py-2.5"
          >
            <div className="min-w-0 text-right">
              <div className="flex items-center gap-2">
                {isCredit ? (
                  <ArrowDownLeft className="h-4 w-4 shrink-0 text-emerald-500" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-red-400" />
                )}
                <p className="truncate text-sm font-medium text-vantix-fg">
                  {tx.reason || walletTransactionTypeLabel(tx.type)}
                </p>
              </div>
              <p className="mt-0.5 text-xs text-vantix-fg-muted">
                {walletTransactionTypeLabel(tx.type)} · {formatWalletDate(tx.createdAt)}
              </p>
              {tx.expiresAt && isCredit ? (
                <p className="mt-0.5 text-[11px] text-vantix-fg-subtle">
                  {formatWalletExpiryLabel(tx.expiresAt)}
                </p>
              ) : null}
            </div>
            <p
              className={`shrink-0 text-sm font-bold ${isCredit ? 'text-emerald-600 dark:text-emerald-300' : 'text-red-400'}`}
              dir="ltr"
            >
              {formatSignedShekel(tx.amount)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
