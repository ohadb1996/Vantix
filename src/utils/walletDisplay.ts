/**
 * עיצוב ותצוגה בלבד של נתוני ארנק (אין כאן לוגיקת עסקית של קאשבק —
 * החישוב והזיכוי נעשים בשרת: maxDelivery-partners/functions/src/vantixCashbackLogic.ts).
 */
import { currentCashbackMonthKey } from './cashbackLogic'
import { formatShekel } from './currency'

export type WalletTxLike = {
  amount: number
  type: string
  createdAt: string
}

export type WalletTxFilter = 'all' | 'cashback'

export type WalletTxSummary = {
  /** סך קאשבק שנצבר בתנועות שנטענו */
  cashbackEarned: number
  /** קאשבק שנצבר בחודש הקלנדרי הנוכחי */
  cashbackThisMonth: number
  /** סך שימוש בארנק (תשלום / פג תוקף) — מספר חיובי */
  spent: number
  cashbackCount: number
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function monthKeyOfIso(iso: string): string | null {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : currentCashbackMonthKey(d)
}

export function summarizeWalletTransactions(
  txs: WalletTxLike[],
  refDate = new Date(),
): WalletTxSummary {
  const monthKey = currentCashbackMonthKey(refDate)
  let cashbackEarned = 0
  let cashbackThisMonth = 0
  let spent = 0
  let cashbackCount = 0
  for (const tx of txs) {
    if (!Number.isFinite(tx.amount)) continue
    if (tx.type === 'cashback' && tx.amount > 0) {
      cashbackEarned += tx.amount
      cashbackCount += 1
      if (monthKeyOfIso(tx.createdAt) === monthKey) cashbackThisMonth += tx.amount
    } else if (tx.amount < 0) {
      spent += -tx.amount
    }
  }
  return {
    cashbackEarned: round2(cashbackEarned),
    cashbackThisMonth: round2(cashbackThisMonth),
    spent: round2(spent),
    cashbackCount,
  }
}

export function filterWalletTransactions<T extends WalletTxLike>(txs: T[], filter: WalletTxFilter): T[] {
  return filter === 'cashback' ? txs.filter((t) => t.type === 'cashback') : txs
}

/** +₪5.00 / -₪12.50 */
export function formatSignedShekel(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0
  const abs = formatShekel(Math.abs(safe))
  if (safe > 0) return `+${abs}`
  if (safe < 0) return `-${abs}`
  return abs
}

export function formatWalletDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('he-IL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** "5%" / "7.5%" */
export function formatPercent(percent: number): string {
  if (!Number.isFinite(percent)) return '0%'
  return Number.isInteger(percent) ? `${percent}%` : `${percent.toFixed(1).replace(/\.0$/, '')}%`
}

type OrderCashbackLike = { cashback_credited?: boolean; cashback_amount?: number }

/** קאשבק שזוכה בפועל על הזמנה (0 אם לא זוכה) */
export function orderCashbackCredited(order: OrderCashbackLike): number {
  if (order.cashback_credited !== true) return 0
  const n = Number(order.cashback_amount)
  return Number.isFinite(n) && n > 0 ? round2(n) : 0
}
