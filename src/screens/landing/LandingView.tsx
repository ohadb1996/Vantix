import type { ComponentType, ReactNode } from 'react'
import { RotatingVantixLogo } from '../../components/branding/RotatingVantixLogo'
import { Bell, Coins, Leaf, MapPin, Search, ShoppingBag, Store, UtensilsCrossed, Wallet } from 'lucide-react'
import { PaymentMethodIcon } from '../../components/checkout/PaymentMethodIcon'
import { CHECKOUT_PAYMENT_OPTIONS } from '../../types/customerProfile'
import {
  APP_STORE_URL,
  BENEFITS,
  CTA_GUEST_LABEL,
  CTA_GUEST_TO,
  CTA_REGISTERED_LABEL,
  CTA_REGISTERED_TO,
  CUISINES,
  FAQ,
  HOW_IT_WORKS,
  LANDING_CONTACT_EMAIL,
  LANDING_GUEST_NOTE,
  LANDING_H1,
  LANDING_LEAD,
  PAYMENTS_LEAD,
  PAYMENTS_TITLE,
  PLAY_STORE_URL,
  STORES_LIVE,
} from './landingContent'

/**
 * תצוגת דף הנחיתה — ללא תלות ב-router/context/דפדפן, כדי שאפשר יהיה לרנדר אותה
 * גם בזמן build (prerender ל-HTML סטטי שזחלנים רואים בלי JS) וגם באפליקציה.
 * ניווט נעשה דרך LinkComponent: בזמן prerender זה <a>, באפליקציה זה Link של react-router.
 */
export type LandingLinkProps = {
  to: string
  className?: string
  children: ReactNode
}
export type LandingLinkComponent = ComponentType<LandingLinkProps>

const AnchorLink: LandingLinkComponent = ({ to, className, children }) => (
  <a href={to} className={className}>
    {children}
  </a>
)

const HOW_ICONS = [Search, ShoppingBag, MapPin] as const
const BENEFIT_ICONS = [UtensilsCrossed, Coins, Wallet, Bell, Leaf, Store] as const

const btnPrimary =
  'vantix-btn-primary inline-flex min-h-[52px] items-center justify-center px-8 py-3 text-base font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vantix-cyan'
const btnSecondary =
  'inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-cyan-500 bg-vantix-surface-raised px-8 py-3 text-base font-bold text-cyan-700 transition hover:bg-cyan-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600 active:scale-[0.98] dark:border-vantix-cyan dark:bg-vantix-surface-raised dark:text-vantix-cyan dark:hover:bg-vantix-cyan/10 dark:focus-visible:outline-vantix-cyan'

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <path d="M5 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 5 3.5Z" fill="currentColor" />
    </svg>
  )
}

function PhoneGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
      <rect x="6" y="2.5" width="12" height="19" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="18" r="1.1" fill="currentColor" />
    </svg>
  )
}

function StoreBadge({
  kind,
  live,
  href,
}: {
  kind: 'play' | 'app'
  live: boolean
  href: string
}) {
  const name = kind === 'play' ? 'Google Play' : 'App Store'
  const small = live ? (kind === 'play' ? 'זמין ב-' : 'הורדה מ-') : 'בקרוב ב-'
  const inner = (
    <>
      {kind === 'play' ? <PlayGlyph /> : <PhoneGlyph />}
      <span className="flex flex-col text-right leading-tight">
        <span className="text-[11px] font-medium text-white/80 dark:text-vantix-fg-muted">{small}</span>
        <span className="text-base font-bold">{name}</span>
      </span>
      {!live && (
        <span className="rounded-full bg-vantix-cyan px-2 py-0.5 text-[11px] font-bold text-white dark:text-black">בקרוב</span>
      )}
    </>
  )
  const cls =
    'inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-transparent bg-brand-midnight px-5 py-2 text-white dark:border-vantix-line/25 dark:bg-vantix-surface-raised dark:text-vantix-fg'
  if (live) {
    return (
      <a href={href} className={`${cls} transition hover:bg-black dark:hover:bg-vantix-surface-muted`} rel="noopener">
        {inner}
      </a>
    )
  }
  return (
    <div className={`${cls} opacity-90`} role="img" aria-label={`${name} – בקרוב`}>
      {inner}
    </div>
  )
}

export function LandingView({
  LinkComponent = AnchorLink,
  header = null,
  afterHero = null,
  belowContent = null,
  embedded = false,
}: {
  LinkComponent?: LandingLinkComponent
  /** Optional client-only chrome (e.g. the shared app MainNav). Omitted in prerender and when AppLayout already provides it. */
  header?: ReactNode
  /** Client-only home widgets under the hero (filters, wallet/location, partners carousel). Omitted in prerender. */
  afterHero?: ReactNode
  /** Optional blocks after the marketing sections (e.g. SMART HANDOFF cards). */
  belowContent?: ReactNode
  /** When true, flows inside AppLayout's scroll main (no nested page scroller / <main>). */
  embedded?: boolean
}) {
  const Link = LinkComponent
  const Body = embedded ? 'div' : 'main'
  return (
    <div
      className={
        embedded
          ? 'vx-landing overflow-x-hidden bg-vantix-surface text-vantix-fg'
          : 'vx-landing h-full overflow-y-auto overflow-x-hidden bg-vantix-surface text-vantix-fg'
      }
      dir="rtl"
      lang="he"
    >
      {header}

      <Body>
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-vantix-orange/10 via-vantix-surface to-vantix-surface dark:from-vantix-cyan/10">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-[120%] rounded-full bg-brand-sky/25 blur-3xl dark:bg-vantix-cyan/20"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-16 right-0 h-72 w-72 translate-x-1/4 rounded-full bg-vantix-orange/30 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-14 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="mx-auto w-full max-w-sm lg:mx-0">
              <div className="rounded-[2rem] border border-vantix-cyan/20 bg-vantix-surface-raised p-6 shadow-xl shadow-vantix-orange/20 dark:shadow-vantix">
                <RotatingVantixLogo
                  staticWordmark
                  whiteBackground
                  variant="hero"
                  alt="לוגו Vantix – משלוחי אוכל"
                  className="mx-auto w-full max-w-[18rem]"
                />
                <ul className="mt-4 space-y-2 text-sm font-medium text-vantix-fg">
                  <li className="flex items-center gap-2 rounded-xl bg-orange-50 px-3 py-2 dark:bg-vantix-orange/15">
                    <Search className="h-4 w-4 shrink-0 text-orange-600 dark:text-vantix-orange" aria-hidden="true" />
                    תפריטים ומחירים גלויים לפני ההזמנה
                  </li>
                  <li className="flex items-center gap-2 rounded-xl bg-cyan-50 px-3 py-2 dark:bg-vantix-cyan/15">
                    <MapPin className="h-4 w-4 shrink-0 text-cyan-700 dark:text-vantix-cyan" aria-hidden="true" />
                    מעקב אחרי השליח על המפה
                  </li>
                  <li className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 dark:bg-emerald-500/15">
                    <Coins className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                    קאשבק לארנק בעסקים שמציעים
                  </li>
                </ul>
              </div>
            </div>

            <div className="text-center lg:col-start-1 lg:text-right">
              <div className="flex flex-col items-stretch justify-center gap-3 sm:flex-row lg:justify-start">
                <Link to={CTA_GUEST_TO} className={btnPrimary}>
                  {CTA_GUEST_LABEL}
                </Link>
                <Link to={CTA_REGISTERED_TO} className={btnSecondary}>
                  {CTA_REGISTERED_LABEL}
                </Link>
              </div>
              <p className="mx-auto mt-4 max-w-xl text-sm text-vantix-fg-muted lg:mx-0">{LANDING_GUEST_NOTE}</p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                <StoreBadge kind="play" live={STORES_LIVE.play} href={PLAY_STORE_URL} />
                <StoreBadge kind="app" live={STORES_LIVE.appStore} href={APP_STORE_URL} />
              </div>
            </div>

            <div className="text-center lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:text-right">
              <h1 className="text-3xl font-extrabold leading-tight text-vantix-fg sm:text-5xl sm:leading-[1.15]">
                {LANDING_H1}
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-vantix-fg-muted sm:text-lg lg:mx-0">
                {LANDING_LEAD}
              </p>
            </div>
          </div>
        </section>

        {afterHero}

        {/* How it works */}
        <section id="how" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8 sm:py-16" aria-labelledby="how-title">
          <h2 id="how-title" className="text-center text-2xl font-extrabold sm:text-4xl">
            הזמנת אוכל במשלוח ב-3 צעדים
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-vantix-fg-muted">
            כך עובדת אפליקציית המשלוחים של Vantix, מהבחירה במסעדה ועד הדלת.
          </p>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = HOW_ICONS[i]
              return (
                <li key={step.title} className="rounded-3xl border border-vantix-line/15 bg-vantix-surface-raised p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-vantix-cyan text-lg font-extrabold text-white dark:text-black">
                      {i + 1}
                    </span>
                    <Icon className="h-6 w-6 text-cyan-600 dark:text-vantix-cyan" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-vantix-fg">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-vantix-fg-muted">{step.text}</p>
                </li>
              )
            })}
          </ol>
        </section>

        {/* Benefits */}
        <section id="benefits" className="bg-vantix-surface-muted py-12 sm:py-16" aria-labelledby="benefits-title">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-8">
            <h2 id="benefits-title" className="text-center text-2xl font-extrabold sm:text-4xl">
              למה להזמין משלוחי אוכל דרך Vantix
            </h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {BENEFITS.map((b, i) => {
                const Icon = BENEFIT_ICONS[i]
                return (
                  <li key={b.title} className="rounded-3xl bg-vantix-surface-raised p-6 shadow-sm ring-1 ring-vantix-line/15">
                    <Icon className="h-7 w-7 text-vantix-cyan" aria-hidden="true" />
                    <h3 className="mt-3 text-lg font-bold text-vantix-fg">{b.title}</h3>
                    <p className="mt-2 leading-relaxed text-vantix-fg-muted">{b.text}</p>
                  </li>
                )
              })}
            </ul>

            <h3 className="mt-12 text-center text-xl font-bold">מה בא לכם היום?</h3>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {CUISINES.map((c) => (
                <li
                  key={c}
                  className="rounded-full border border-vantix-cyan/25 bg-vantix-surface-raised px-4 py-2 text-sm font-semibold text-vantix-fg"
                >
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cashback / registered */}
        <section id="cashback" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-8 sm:py-16" aria-labelledby="cashback-title">
          <div className="rounded-[2rem] border border-transparent bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-white sm:p-12 dark:border-vantix-cyan/30 dark:from-vantix-surface-raised dark:to-vantix-surface-muted dark:text-vantix-fg">
            <h2 id="cashback-title" className="text-2xl font-extrabold sm:text-4xl">
              משתמש רשום? הארנק והקאשבק מחכים לכם
            </h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-slate-200 dark:text-vantix-fg-muted">
              התחברו כדי לראות את יתרת הארנק, את הקאשבק שצברתם ואת היסטוריית ההזמנות, ולהשתמש ביתרה בהזמנה הבאה.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to={CTA_REGISTERED_TO} className={btnPrimary}>
                {CTA_REGISTERED_LABEL}
              </Link>
              <Link
                to={CTA_GUEST_TO}
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border-2 border-white/60 px-8 py-3 text-base font-bold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white dark:border-vantix-cyan dark:text-vantix-cyan dark:hover:bg-vantix-cyan/10 dark:focus-visible:outline-vantix-cyan"
              >
                {CTA_GUEST_LABEL}
              </Link>
            </div>
          </div>
        </section>


        {/* Payments / crypto */}
        <section id="payments" className="mx-auto w-full max-w-6xl px-4 pb-4 sm:px-8" aria-labelledby="payments-title">
          <div className="rounded-[2rem] border border-vantix-cyan/25 bg-gradient-to-br from-vantix-orange/10 via-vantix-surface-raised to-brand-sky/10 p-8 text-center shadow-sm sm:p-12 dark:from-vantix-surface-muted dark:via-vantix-surface-raised dark:to-vantix-cyan/10">
            <h2 id="payments-title" className="text-2xl font-extrabold text-vantix-fg sm:text-4xl">
              {PAYMENTS_TITLE}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-vantix-fg-muted sm:text-lg">
              {PAYMENTS_LEAD}
            </p>
            <ul className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {CHECKOUT_PAYMENT_OPTIONS.map((opt) => {
                const isCrypto = opt.type === 'crypto'
                return (
                  <li
                    key={opt.type}
                    className={
                      isCrypto
                        ? 'inline-flex items-center gap-2 rounded-full bg-vantix-cyan px-4 py-2 text-sm font-bold text-white shadow-md dark:text-black'
                        : 'inline-flex items-center gap-2 rounded-full border border-vantix-line/15 bg-vantix-surface-raised px-4 py-2 text-sm font-semibold text-vantix-fg'
                    }
                  >
                    <PaymentMethodIcon type={opt.type} boxed={false} className="h-5 w-5" />
                    <span>{opt.label}</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        {belowContent}

        {/* FAQ */}
        <section id="faq" className="mx-auto w-full max-w-3xl px-4 pb-14 sm:px-8 sm:pb-20" aria-labelledby="faq-title">
          <h2 id="faq-title" className="text-center text-2xl font-extrabold sm:text-4xl">
            שאלות נפוצות
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((item) => (
              <details key={item.q} className="group rounded-2xl border border-vantix-line/15 bg-vantix-surface-raised p-5" open>
                <summary className="cursor-pointer list-none text-lg font-bold text-vantix-fg">{item.q}</summary>
                <p className="mt-2 leading-relaxed text-vantix-fg-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </Body>

      <footer className="border-t border-vantix-line/10 bg-vantix-surface-muted">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-vantix-fg-muted sm:flex-row sm:px-8">
          <span>© Vantix. כל הזכויות שמורות.</span>
          <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <a href="/privacy" className="font-semibold text-vantix-fg underline-offset-2 hover:underline">
              מדיניות פרטיות
            </a>
            <a href="/terms" className="font-semibold text-vantix-fg underline-offset-2 hover:underline">
              תנאי שימוש
            </a>
            <a href="/account-deletion" className="font-semibold text-vantix-fg underline-offset-2 hover:underline">
              מחיקת חשבון
            </a>
            <a href={`mailto:${LANDING_CONTACT_EMAIL}`} className="font-semibold text-vantix-fg underline-offset-2 hover:underline">
              {LANDING_CONTACT_EMAIL}
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
