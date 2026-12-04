import { useState, type RefObject } from 'react'
import { CreditCard, LogIn, MapPin, Pencil, Plus, ShieldCheck, User } from 'lucide-react'
import { SavedAddressFormModal } from '../profile/SavedAddressFormModal'
import { SavedContactFormModal } from '../profile/SavedContactFormModal'
import { addressSummary, contactSummary } from '../profile/savedDisplay'
import type {
  PaymentMethodType,
  SavedAddress,
  SavedAddressInput,
  SavedContactInput,
} from '../../types/customerProfile'
import { PAYMENT_METHOD_LABELS } from '../../types/customerProfile'
import { PaymentMethodIcon } from './PaymentMethodIcon'
import { CRYPTO_PAY_CURRENCY_OPTIONS, type CryptoPayCurrency } from '../../services/paymentService'
import { GUEST_PAYMENT_TYPES } from '../../utils/customerTier'
import type { GuestCardErrors, GuestOneTimeCard } from '../../utils/guestCheckout'
import { formatCardNumberInput } from '../../utils/cardNumber'

type GuestContact = { fullName: string; phone: string; phoneSecondary?: string }

type Props = {
  contact: GuestContact
  address: Omit<SavedAddress, 'id'>
  onContactChange: (c: SavedContactInput) => void
  onAddressChange: (a: SavedAddressInput) => void
  hideAddress?: boolean
  selectedPaymentType?: PaymentMethodType
  selectedCryptoCurrency?: CryptoPayCurrency
  onSelectPaymentMethod: (type: PaymentMethodType, cryptoCurrency?: CryptoPayCurrency) => void
  card: GuestOneTimeCard
  onCardChange: (card: GuestOneTimeCard) => void
  cardErrors?: GuestCardErrors
  paymentHighlight?: boolean
  paymentSectionRef?: RefObject<HTMLDivElement | null>
  /** התחברות אופציונלית (קאשבק + שמירת פרטים) */
  onLoginClick?: () => void
  cashbackPercent?: number | null
}

const inputClass =
  'min-h-[48px] w-full rounded-xl border border-vantix-line/10 bg-vantix-surface-raised px-3 py-2.5 text-base text-vantix-fg focus:outline-none focus:ring-2 focus:ring-vantix-cyan/40'

function Block({
  icon,
  label,
  summary,
  empty,
  onEdit,
}: {
  icon: React.ReactNode
  label: string
  summary?: string
  empty: string
  onEdit: () => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-vantix-fg">
        {icon}
        {label}
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-vantix-cyan/20 bg-vantix-surface px-4 py-3 text-right transition hover:border-vantix-cyan/40"
      >
        <span className={`truncate text-sm ${summary ? 'text-vantix-fg' : 'text-vantix-fg-subtle'}`}>
          {summary || empty}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-xs text-vantix-cyan">
          {summary ? <Pencil className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {summary ? 'עריכה' : 'הוספה'}
        </span>
      </button>
    </div>
  )
}

/**
 * צ'קאאוט אורח: פרטים להזמנה הזו בלבד (לא נשמרים בפרופיל), תשלום חד-פעמי.
 * אין יתרת ארנק, אין כרטיסים שמורים, אין "שמור כרטיס", ואין צבירת קאשבק.
 */
export function GuestCheckoutDetails({
  contact,
  address,
  onContactChange,
  onAddressChange,
  hideAddress = false,
  selectedPaymentType,
  selectedCryptoCurrency,
  onSelectPaymentMethod,
  card,
  onCardChange,
  cardErrors = {},
  paymentHighlight = false,
  paymentSectionRef,
  onLoginClick,
  cashbackPercent,
}: Props) {
  const [contactOpen, setContactOpen] = useState(false)
  const [addressOpen, setAddressOpen] = useState(false)

  const hasContact = !!(contact.fullName.trim() && contact.phone.trim())
  const hasAddress = !!(address.delivery_city.trim() && address.delivery_street.trim())
  const setCard = (patch: Partial<GuestOneTimeCard>) => onCardChange({ ...card, ...patch })

  return (
    <div className="mb-5 space-y-4 rounded-2xl border border-vantix-cyan/20 bg-vantix-surface p-4" data-testid="guest-checkout">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-vantix-fg">הזמנה כאורח</p>
          <p className="mt-0.5 text-xs leading-relaxed text-vantix-fg-muted">
            תשלום חד-פעמי — הפרטים לא נשמרים.
            {cashbackPercent != null && cashbackPercent > 0
              ? ` משתמשים רשומים צוברים ${cashbackPercent}% קאשבק.`
              : ''}
          </p>
        </div>
        {onLoginClick ? (
          <button
            type="button"
            onClick={onLoginClick}
            className="flex shrink-0 items-center gap-1 rounded-full border border-vantix-cyan/30 bg-vantix-cyan/5 px-2.5 py-1 text-xs font-semibold text-vantix-cyan transition hover:bg-vantix-cyan/10"
          >
            <LogIn className="h-3.5 w-3.5" />
            התחברות (לא חובה)
          </button>
        ) : null}
      </div>

      <Block
        icon={<User className="h-4 w-4 text-vantix-cyan" />}
        label="פרטים אישיים"
        summary={hasContact ? `${contact.fullName} · ${contactSummary({ id: 'guest', ...contact })}` : undefined}
        empty="שם וטלפון להזמנה"
        onEdit={() => setContactOpen(true)}
      />

      {!hideAddress && (
        <Block
          icon={<MapPin className="h-4 w-4 text-vantix-cyan" />}
          label="כתובת למשלוח"
          summary={hasAddress ? addressSummary({ id: 'guest', ...address }) : undefined}
          empty="הוספת כתובת למשלוח"
          onEdit={() => setAddressOpen(true)}
        />
      )}

      <div
        ref={paymentSectionRef}
        className={`rounded-xl transition ${
          paymentHighlight ? 'ring-2 ring-vantix-orange/80 ring-offset-2 ring-offset-vantix-surface' : ''
        }`}
      >
        <div className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-vantix-fg">
          <CreditCard className="h-4 w-4 text-vantix-cyan" />
          אמצעי תשלום
          {paymentHighlight ? <span className="text-xs font-medium text-vantix-orange">· נדרש לבחירה</span> : null}
        </div>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="אמצעי תשלום">
          {GUEST_PAYMENT_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={selectedPaymentType === type}
              onClick={() =>
                onSelectPaymentMethod(
                  type,
                  type === 'crypto' ? selectedCryptoCurrency ?? CRYPTO_PAY_CURRENCY_OPTIONS[0].id : undefined,
                )
              }
              className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                selectedPaymentType === type
                  ? 'border-vantix-cyan bg-vantix-cyan/10 text-vantix-cyan'
                  : 'border-vantix-cyan/20 text-vantix-fg hover:border-vantix-cyan/40'
              }`}
            >
              <PaymentMethodIcon type={type} />
              <span>{PAYMENT_METHOD_LABELS[type]}</span>
            </button>
          ))}
        </div>

        {selectedPaymentType === 'crypto' ? (
          <div className="mt-2 flex gap-2">
            {CRYPTO_PAY_CURRENCY_OPTIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectPaymentMethod('crypto', c.id)}
                className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  selectedCryptoCurrency === c.id
                    ? 'border-vantix-cyan bg-vantix-cyan/10 text-vantix-cyan'
                    : 'border-vantix-cyan/20 text-vantix-fg hover:border-vantix-cyan/40'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        ) : null}

        {selectedPaymentType === 'credit' ? (
          <div className="mt-3 space-y-3 rounded-2xl border border-vantix-cyan/20 bg-vantix-surface p-4" data-testid="guest-one-time-card">
            <div className="flex items-start gap-2 text-xs text-vantix-fg-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vantix-cyan" aria-hidden />
              חיוב חד-פעמי מאובטח. פרטי הכרטיס לא נשמרים.
            </div>
            <div>
              <label htmlFor="guest-card-number" className="mb-1.5 block text-sm font-medium text-vantix-fg">
                מספר כרטיס
              </label>
              <input
                id="guest-card-number"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                dir="ltr"
                value={card.cardNumber}
                onChange={(e) => setCard({ cardNumber: formatCardNumberInput(e.target.value) })}
                className={inputClass}
                placeholder="0000 0000 0000 0000"
              />
              {cardErrors.cardNumber ? <p className="mt-1 text-xs text-vantix-orange">{cardErrors.cardNumber}</p> : null}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="guest-card-mm" className="mb-1.5 block text-sm font-medium text-vantix-fg">חודש</label>
                <input
                  id="guest-card-mm"
                  inputMode="numeric"
                  autoComplete="cc-exp-month"
                  dir="ltr"
                  maxLength={2}
                  value={card.expiryMonth}
                  onChange={(e) => setCard({ expiryMonth: e.target.value.replace(/\D/g, '').slice(0, 2) })}
                  className={inputClass}
                  placeholder="MM"
                />
                {cardErrors.expiryMonth ? <p className="mt-1 text-xs text-vantix-orange">{cardErrors.expiryMonth}</p> : null}
              </div>
              <div>
                <label htmlFor="guest-card-yy" className="mb-1.5 block text-sm font-medium text-vantix-fg">שנה</label>
                <input
                  id="guest-card-yy"
                  inputMode="numeric"
                  autoComplete="cc-exp-year"
                  dir="ltr"
                  maxLength={4}
                  value={card.expiryYear}
                  onChange={(e) => setCard({ expiryYear: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className={inputClass}
                  placeholder="YY"
                />
                {cardErrors.expiryYear ? <p className="mt-1 text-xs text-vantix-orange">{cardErrors.expiryYear}</p> : null}
              </div>
              <div>
                <label htmlFor="guest-card-cvv" className="mb-1.5 block text-sm font-medium text-vantix-fg">CVV</label>
                <input
                  id="guest-card-cvv"
                  type="password"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  dir="ltr"
                  maxLength={4}
                  value={card.cvv}
                  onChange={(e) => setCard({ cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className={inputClass}
                />
                {cardErrors.cvv ? <p className="mt-1 text-xs text-vantix-orange">{cardErrors.cvv}</p> : null}
              </div>
            </div>
            <div>
              <label htmlFor="guest-card-holder" className="mb-1.5 block text-sm font-medium text-vantix-fg">
                ת.ז בעל הכרטיס
              </label>
              <input
                id="guest-card-holder"
                inputMode="numeric"
                dir="ltr"
                maxLength={9}
                value={card.holderId}
                onChange={(e) => setCard({ holderId: e.target.value.replace(/\D/g, '').slice(0, 9) })}
                className={inputClass}
              />
              {cardErrors.holderId ? <p className="mt-1 text-xs text-vantix-orange">{cardErrors.holderId}</p> : null}
            </div>
          </div>
        ) : null}
      </div>

      {contactOpen && (
        <SavedContactFormModal
          initial={hasContact ? { id: 'guest', ...contact } : null}
          onClose={() => setContactOpen(false)}
          onSubmit={(data) => {
            onContactChange(data)
            setContactOpen(false)
          }}
        />
      )}

      {addressOpen && (
        <SavedAddressFormModal
          initial={hasAddress ? { id: 'guest', ...address } : null}
          onClose={() => setAddressOpen(false)}
          onSubmit={(data) => {
            onAddressChange(data)
            setAddressOpen(false)
          }}
        />
      )}
    </div>
  )
}
