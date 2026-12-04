import { ChevronDown } from 'lucide-react'
import { VANTIX_BUSINESS_FAQ } from '../../shared/vantixBusinessPlans'

export function VantixBusinessSubscriptionFaq() {
  return (
    <section className="mx-auto mt-16 max-w-3xl" aria-labelledby="vantix-biz-faq-heading">
      <div className="mb-8 text-center">
        <h2 id="vantix-biz-faq-heading" className="mb-3 font-display text-3xl font-bold text-vantix-fg md:text-4xl">
          שאלות נפוצות
        </h2>
        <p className="text-lg text-vantix-fg-muted">תשובות קצרות על המנוי, התמחור והתפריט</p>
      </div>

      <div className="space-y-2">
        {VANTIX_BUSINESS_FAQ.map((item) => (
          <details
            key={item.q}
            className="group rounded-xl border border-vantix-line/10 bg-vantix-overlay/[0.04] shadow-sm transition-colors hover:border-vantix-cyan/40 open:border-vantix-cyan/50 open:bg-vantix-overlay/[0.06] open:shadow-md"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-start font-semibold text-vantix-fg [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 leading-snug">{item.q}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-vantix-cyan transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <div className="border-t border-vantix-line/10 px-4 pb-4 text-[15px] leading-relaxed text-vantix-fg-muted">
              <p className="pt-3">{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
