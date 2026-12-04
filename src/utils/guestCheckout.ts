/**
 * צ'קאאוט אורח — כרטיס אשראי חד-פעמי (לא נשמר, בלי טוקן).
 * אותה בדיקה רצה גם בשרת (maxDelivery-partners functions/src/vantixCashbackLogic.ts → parseOneTimeCard);
 * כאן היא רק לחוויית משתמש — השרת הוא מקור האמת.
 */
export type GuestOneTimeCard = {
  cardNumber: string
  expiryMonth: string
  expiryYear: string
  holderId: string
  cvv: string
}

export const EMPTY_GUEST_CARD: GuestOneTimeCard = {
  cardNumber: '',
  expiryMonth: '',
  expiryYear: '',
  holderId: '',
  cvv: '',
}

export type GuestCardErrors = Partial<Record<keyof GuestOneTimeCard, string>>

const digits = (s: string) => s.replace(/\D/g, '')

export function validateGuestOneTimeCard(card: GuestOneTimeCard): GuestCardErrors {
  const err: GuestCardErrors = {}
  if (digits(card.cardNumber).length !== 16) err.cardNumber = 'מספר כרטיס חייב להיות 16 ספרות'
  const mm = Number(digits(card.expiryMonth))
  if (!digits(card.expiryMonth) || !Number.isInteger(mm) || mm < 1 || mm > 12) err.expiryMonth = 'חודש לא תקין'
  if (!/^\d{2}(\d{2})?$/.test(digits(card.expiryYear))) err.expiryYear = 'שנה לא תקינה'
  const id = digits(card.holderId)
  if (id.length < 5 || id.length > 9) err.holderId = 'נא להזין ת.ז של בעל הכרטיס'
  if (!/^\d{3,4}$/.test(digits(card.cvv))) err.cvv = 'CVV לא תקין'
  return err
}

/** מטען לשרת: `payment.oneTimeCard` + `payment.cvv`. */
export function toOneTimeCardPayload(card: GuestOneTimeCard) {
  return {
    cvv: digits(card.cvv),
    oneTimeCard: {
      cardNumber: digits(card.cardNumber),
      expiryMonth: digits(card.expiryMonth).padStart(2, '0'),
      expiryYear: digits(card.expiryYear).slice(-2),
      holderId: digits(card.holderId),
    },
  }
}
