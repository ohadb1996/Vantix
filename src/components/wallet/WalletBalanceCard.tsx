import { Clock, Coins, Loader2 } from 'lucide-react'
import { useWalletSummary } from '../../hooks/useWalletBalance'
import { AnimatedWalletBalance } from './AnimatedWalletBalance'
import { formatShekel } from '../../utils/currency'
import { formatWalletExpiryLabel } from '../../services/walletService'
import { WALLET_EXPIRY_DAYS } from '../../constants/wallet'
import type { WalletTxSummary } from '../../utils/walletDisplay'

type Props = {
  /** סיכום קאשבק מהתנועות (אם כבר נטענו) */
  txSummary?: WalletTxSummary
}

/** כרטיס יתרה: יתרה זמינה, תוקף קרוב, וקאשבק החודש. */
export function WalletBalanceCard({ txSummary }: Props) {
  const { data: summary, isLoading } = useWalletSummary()
  const expiryLabel = formatWalletExpiryLabel(summary?.nearestExpiryAt)

  return (
    <section
      aria-label="יתרה בארנק"
      className="rounded-2xl border border-vantix-cyan/20 bg-vantix-cyan/5 p-5 shadow-sm"
    >
      <p className="text-sm text-vantix-fg-muted">יתרה זמינה</p>
      {isLoading ? (
        <div className="mt-1 flex items-center gap-2 text-sm text-vantix-fg-muted">
          <Loader2 className="h-4 w-4 animate-spin text-vantix-cyan" />
          טוען...
        </div>
      ) : (
        <p className="mt-1 font-display text-4xl font-bold text-vantix-fg">
          <AnimatedWalletBalance balance={summary?.balance ?? 0} isReady={!isLoading} />
        </p>
      )}
      {expiryLabel && (summary?.nearestExpiryAmount ?? 0) > 0 ? (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-300">
          <Clock className="h-3.5 w-3.5" />
          {formatShekel(summary!.nearestExpiryAmount!)} {expiryLabel}
        </p>
      ) : null}
      {txSummary && txSummary.cashbackCount > 0 ? (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-300">
          <Coins className="h-4 w-4" aria-hidden />
          החודש צברת {formatShekel(txSummary.cashbackThisMonth)} קאשבק
        </p>
      ) : null}
      <p className="mt-3 text-xs text-vantix-fg-subtle">
        הקאשבק תקף {WALLET_EXPIRY_DAYS} יום מרגע הזיכוי, ומנוצל אוטומטית מהישן לחדש.
      </p>
    </section>
  )
}
