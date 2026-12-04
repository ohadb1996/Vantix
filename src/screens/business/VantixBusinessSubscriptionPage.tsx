import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Crown, Loader2, Rocket, Star } from 'lucide-react'
import {
  VANTIX_BILLING_FREQUENCIES,
  VANTIX_BILLING_FREQUENCY_IDS,
  VANTIX_BUSINESS_PLANS,
  VANTIX_BUSINESS_PLAN_ORDER,
  VANTIX_BUSINESS_POPULAR_PLAN,
  discountBadgeFor,
  featuresFor,
  monthlyPriceFor,
  savingsLabelFor,
  type VantixBillingFrequency,
  type VantixBusinessPlanId,
} from '../../shared/vantixBusinessPlans'
import {
  startVantixSubscriptionCheckout,
  VantixSubscriptionBackendNotReadyError,
} from '../../services/vantixBusinessSubscriptionService'
import { VantixBusinessPlanComparison } from './VantixBusinessPlanComparison'
import { VantixBusinessSubscriptionFaq } from './VantixBusinessSubscriptionFaq'

/** מה שייחודי לתצוגה בלבד. שם, מחיר ויתרונות מגיעים מהקטלוג המשותף. */
const PLAN_VISUALS: Record<VantixBusinessPlanId, { icon: ReactNode; color: string }> = {
  basic: { icon: <Star className="h-6 w-6" />, color: 'from-blue-500 to-indigo-600' },
  premium: { icon: <Rocket className="h-6 w-6" />, color: 'from-vantix-cyan to-vantix-cyan-600' },
  vip: { icon: <Crown className="h-6 w-6" />, color: 'from-orange-500 to-red-500' },
}

const PROMISES = [
  'מוכרים ישירות ללקוחות הקצה של Vantix',
  'תפריט, הזמנות וסליקה במקום אחד',
  'כל המחירים כוללים מע״מ',
  'תשלום שנתי או דו שנתי חוסך עד 25%',
]

/** TODO(Ohad): ניסוח סופי; הכפתור מחובר ל-stub עד שיהיה backend לרכישה. */
const CTA_LABEL = 'התחילו עכשיו'

/** דף עצמאי (בלי ניווט הלקוחות), לא מקושר מדף הנחיתה ולא נכנס ל-sitemap; noindex. */
export function VantixBusinessSubscriptionPage() {
  const [params] = useSearchParams()
  const businessId = params.get('businessId')
  const [frequency, setFrequency] = useState<VantixBillingFrequency>('yearly')
  const [loadingPlanId, setLoadingPlanId] = useState<VantixBusinessPlanId | null>(null)
  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(null)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'מנוי Vantix לעסקים'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => {
      document.title = previousTitle
      meta.remove()
    }
  }, [])

  const handleSelectPlan = async (planId: VantixBusinessPlanId) => {
    setLoadingPlanId(planId)
    setNotice(null)
    try {
      const { paymentUrl } = await startVantixSubscriptionCheckout({ planId, frequency, businessId })
      window.location.href = paymentUrl
    } catch (err) {
      if (err instanceof VantixSubscriptionBackendNotReadyError) {
        setNotice({ kind: 'info', text: 'הרכישה תיפתח בקרוב. המסלול שבחרתם עדיין לא נשמר ולא בוצע חיוב.' })
      } else {
        setNotice({ kind: 'error', text: err instanceof Error ? err.message : 'שגיאה ביצירת קישור תשלום' })
      }
    } finally {
      setLoadingPlanId(null)
    }
  }

  return (
    <div
      className="vantix-page-bg h-full overflow-y-auto overflow-x-hidden pb-[calc(2rem+var(--sab))] text-vantix-fg"
      dir="rtl"
      data-testid="vantix-business-subscription"
    >
      <div className="container mx-auto max-w-6xl px-4 py-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center md:mb-12"
        >
          <span className="mb-4 inline-block rounded-full border border-vantix-cyan/30 bg-vantix-cyan/10 px-4 py-1 text-sm font-semibold text-vantix-cyan">
            Vantix לעסקים
          </span>
          <h1 className="mb-4 font-display text-3xl font-bold text-vantix-fg md:text-5xl">
            בחרו את המסלול המתאים לכם
          </h1>
          <p className="mx-auto mb-6 max-w-2xl text-lg text-vantix-fg-muted md:text-xl">
            מוכרים ללקוחות הקצה של Vantix. ככל שהמסלול גבוה יותר, העמלה נמוכה יותר ונפתחים עוד כלים.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {PROMISES.map((item) => (
              <span key={item} className="inline-flex items-center gap-2 text-vantix-fg">
                <Check className="h-5 w-5 flex-shrink-0 text-vantix-cyan" />
                {item}
              </span>
            ))}
          </div>
        </motion.div>

        {/* בורר תקופת חיוב */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10 flex justify-center"
        >
          <div
            role="radiogroup"
            aria-label="תקופת חיוב"
            className="grid w-full max-w-2xl grid-cols-3 items-stretch gap-1.5 rounded-[2rem] border border-vantix-cyan/30 bg-vantix-surface-raised/60 p-2 shadow-2xl shadow-black/20 backdrop-blur-sm"
          >
            {VANTIX_BILLING_FREQUENCY_IDS.map((f) => {
              const isActive = frequency === f
              const badge = discountBadgeFor(f)
              return (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  data-testid={`billing-${f}`}
                  onClick={() => setFrequency(f)}
                  className={`relative flex flex-col items-center justify-center gap-2 rounded-[1.5rem] px-3 py-4 text-center transition-all duration-300 sm:gap-3 sm:px-5 sm:py-5 ${
                    isActive
                      ? 'bg-vantix-cyan/10 shadow-[0_0_24px_rgb(var(--vantix-cyan)/0.45),inset_0_0_18px_rgb(var(--vantix-cyan)/0.15)] ring-2 ring-vantix-cyan'
                      : 'bg-transparent hover:bg-vantix-overlay/[0.03]'
                  }`}
                >
                  <span
                    className={`font-bold tracking-tight transition-all duration-300 ${
                      isActive ? 'text-xl text-vantix-fg sm:text-2xl' : 'text-base text-vantix-fg-muted sm:text-lg'
                    }`}
                  >
                    {VANTIX_BILLING_FREQUENCIES[f].label}
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-all duration-300 sm:text-xs ${
                      isActive
                        ? 'bg-vantix-cyan text-black shadow-[0_0_14px_rgb(var(--vantix-cyan)/0.5)]'
                        : 'border border-vantix-line/15 bg-transparent text-vantix-fg-muted'
                    }`}
                  >
                    {badge ?? '0%'}
                  </span>
                </button>
              )
            })}
          </div>
        </motion.div>

        {notice && (
          <div
            role="status"
            data-testid="subscription-notice"
            className={`mx-auto mb-6 max-w-2xl rounded-xl border-2 p-4 text-center ${
              notice.kind === 'error'
                ? 'border-red-500/30 bg-red-500/10 text-red-500'
                : 'border-vantix-cyan/30 bg-vantix-cyan/10 text-vantix-fg'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VANTIX_BUSINESS_PLAN_ORDER.map((planId, index) => {
            const plan = VANTIX_BUSINESS_PLANS[planId]
            const visuals = PLAN_VISUALS[planId]
            const popular = planId === VANTIX_BUSINESS_POPULAR_PLAN
            const price = monthlyPriceFor(planId, frequency)
            const savings = savingsLabelFor(planId, frequency)
            return (
              <motion.div
                key={planId}
                data-testid={`plan-${planId}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className={`vantix-soft-card relative rounded-2xl p-6 transition-all duration-300 ${
                  popular
                    ? 'bg-gradient-to-br from-vantix-cyan/[0.10] via-vantix-surface-raised to-vantix-cyan/[0.05] hover:border-vantix-cyan/60 hover:shadow-xl hover:shadow-vantix-cyan/25'
                    : 'hover:border-vantix-cyan/60 hover:shadow-xl hover:shadow-vantix-cyan/10'
                }`}
              >
                {popular && (
                  <div className="absolute -top-3 right-1/2 z-30 translate-x-1/2 drop-shadow-sm">
                    <span className="rounded-full border border-vantix-cyan/60 bg-gradient-to-r from-vantix-cyan to-vantix-cyan-600 px-4 py-1.5 text-sm font-semibold text-white shadow-md shadow-vantix-cyan/30">
                      הכי פופולרי
                    </span>
                  </div>
                )}

                <div className="relative z-10 mb-6 text-center">
                  <div
                    className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r ${visuals.color} text-white shadow-lg ${
                      popular ? 'shadow-vantix-cyan/50 ring-2 ring-vantix-cyan/40' : ''
                    }`}
                  >
                    {visuals.icon}
                  </div>
                  <h3 className="mb-2 text-2xl font-bold text-vantix-fg">{plan.label}</h3>
                  <p className="mb-2 text-sm text-vantix-fg-muted">{plan.description}</p>
                  <div className="mb-2">
                    <span className="text-4xl font-bold text-vantix-fg" data-testid={`price-${planId}`}>
                      ₪{price}
                    </span>
                    <span className="mr-1 text-vantix-fg-muted">/חודש</span>
                  </div>
                  <p className="mb-2 min-h-[1.25rem] text-sm font-medium text-vantix-cyan" data-testid={`savings-${planId}`}>
                    {savings}
                  </p>
                  <button
                    type="button"
                    data-testid={`cta-${planId}`}
                    onClick={() => void handleSelectPlan(planId)}
                    disabled={loadingPlanId !== null}
                    className="mt-4 w-full rounded-xl border border-vantix-cyan/30 bg-vantix-surface-raised py-4 text-lg font-semibold text-vantix-fg shadow-sm transition-all hover:border-vantix-cyan hover:bg-vantix-cyan/10 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span className="inline-flex w-full items-center justify-center">
                      {loadingPlanId === planId ? (
                        <>
                          <Loader2 className="ml-2 h-5 w-5 animate-spin" />
                          רגע...
                        </>
                      ) : (
                        <>
                          {CTA_LABEL}
                          <ArrowRight className="mr-2 h-5 w-5" />
                        </>
                      )}
                    </span>
                  </button>
                </div>

                <ul className="relative z-10 mb-2 space-y-3">
                  {featuresFor(planId).map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-5 w-5 flex-shrink-0 text-vantix-cyan" />
                      <span className="text-vantix-fg">{feature}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )
          })}
        </div>

        <VantixBusinessPlanComparison />

        <VantixBusinessSubscriptionFaq />
      </div>
    </div>
  )
}
