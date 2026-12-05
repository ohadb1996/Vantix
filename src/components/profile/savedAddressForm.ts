/** בדיקת טופס כתובת חדשה/עריכה בלבד. כתובות שמורות קיימות לא עוברות את הבדיקה הזו בבחירה להזמנה. */
export const REQUIRED_FIELD_MESSAGE = 'שדה חובה'
export const FULL_ADDRESS_REQUIRED_MESSAGE = 'נא לבחור כתובת מלאה מהרשימה'

export function validateSavedAddressForm(input: {
  label: string
  city: string
  street: string
  floor: string
  apartment: string
  notes: string
}): Record<string, string> {
  const err: Record<string, string> = {}
  if (!input.label.trim()) err.label = REQUIRED_FIELD_MESSAGE
  if (!input.city.trim() || !input.street.trim()) err.fullAddress = FULL_ADDRESS_REQUIRED_MESSAGE
  if (!input.floor.trim()) err.floor = REQUIRED_FIELD_MESSAGE
  if (!input.apartment.trim()) err.apartment = REQUIRED_FIELD_MESSAGE
  if (!input.notes.trim()) err.notes = REQUIRED_FIELD_MESSAGE
  return err
}
