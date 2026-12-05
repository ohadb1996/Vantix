import { Star } from 'lucide-react'

interface OrderGoogleReviewCardProps {
  reviewUrl: string
  businessName?: string
}

/** בקשת ביקורת בגוגל אחרי שההזמנה נמסרה – אותה בקשה לכל לקוח, בלי תגמול. */
export function OrderGoogleReviewCard({ reviewUrl, businessName }: OrderGoogleReviewCardProps) {
  return (
    <div className="pointer-events-auto mx-auto w-full max-w-lg rounded-2xl border border-vantix-cyan/30 bg-vantix-surface-raised/92 px-4 py-3 shadow-lg backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Star className="h-5 w-5 shrink-0 text-vantix-cyan" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-vantix-fg">נהניתם? ספרו לאחרים בגוגל</p>
          {businessName && <p className="truncate text-[11px] text-vantix-fg-subtle">{businessName}</p>}
        </div>
        <a
          href={reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-xl bg-vantix-cyan px-4 py-2 text-sm font-semibold text-black"
        >
          כתיבת ביקורת בגוגל
        </a>
      </div>
    </div>
  )
}
