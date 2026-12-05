import { useMemo, useState } from 'react'
import { MapPin } from 'lucide-react'
import { ProfileFormModal, Field, ModalActions } from './ProfileFormModal'
import { AddressAutocompleteField } from './AddressAutocompleteField'
import { formatFullAddress } from './savedDisplay'
import { validateSavedAddressForm } from './savedAddressForm'
import type { SavedAddress, SavedAddressInput } from '../../types/customerProfile'

export function SavedAddressFormModal({
  initial,
  saving,
  onSubmit,
  onClose,
}: {
  initial?: SavedAddress | null
  saving?: boolean
  onSubmit: (data: SavedAddressInput) => void
  onClose: () => void
}) {
  const [label, setLabel] = useState(initial?.label ?? '')
  const [city, setCity] = useState(initial?.delivery_city ?? '')
  const [street, setStreet] = useState(initial?.delivery_street ?? '')
  const [building, setBuilding] = useState(initial?.delivery_building_number ?? '')
  const [floor, setFloor] = useState(initial?.delivery_floor ?? '')
  const [apartment, setApartment] = useState(initial?.delivery_apartment ?? '')
  const [buildingCode, setBuildingCode] = useState(initial?.delivery_building_code ?? '')
  const [notes, setNotes] = useState(initial?.delivery_notes ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const fullAddressValue = useMemo(
    () => formatFullAddress({ delivery_street: street, delivery_building_number: building, delivery_city: city }),
    [street, building, city]
  )

  const clearError = (key: string) =>
    setErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev))

  const submit = () => {
    const err = validateSavedAddressForm({ label, city, street, floor, apartment, notes })
    setErrors(err)
    if (Object.keys(err).length > 0) return
    onSubmit({
      label: label.trim(),
      delivery_city: city.trim(),
      delivery_street: street.trim(),
      delivery_building_number: building.trim() || '',
      delivery_floor: floor.trim(),
      delivery_apartment: apartment.trim(),
      delivery_building_code: buildingCode.trim() || undefined,
      delivery_notes: notes.trim(),
      isDefault: initial?.isDefault,
    })
  }

  return (
    <ProfileFormModal
      title={initial ? 'עריכת כתובת' : 'כתובת חדשה'}
      icon={<MapPin className="h-5 w-5 text-vantix-cyan" />}
      onClose={onClose}
      footer={<ModalActions onCancel={onClose} onSubmit={submit} saving={saving} />}
    >
      <Field
        label="כינוי לכתובת"
        placeholder="בית, עבודה..."
        value={label}
        onChange={(v) => {
          setLabel(v)
          clearError('label')
        }}
        error={errors.label}
        hideRequirementHint
      />
      <AddressAutocompleteField
        value={fullAddressValue}
        error={errors.fullAddress}
        onSelect={({ city: nextCity, street: nextStreet, buildingNumber }) => {
          if (nextCity) {
            setCity(nextCity)
            clearError('fullAddress')
          }
          if (nextStreet) {
            setStreet(nextStreet)
            clearError('fullAddress')
          }
          if (buildingNumber) setBuilding(buildingNumber)
        }}
      />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.35fr)] items-start gap-2 sm:gap-3">
        <Field
          label="קומה"
          placeholder="קומה"
          value={floor}
          onChange={(v) => {
            setFloor(v)
            clearError('floor')
          }}
          error={errors.floor}
          hideRequirementHint
          labelClassName="whitespace-nowrap"
        />
        <Field
          label="דירה"
          placeholder="דירה"
          value={apartment}
          onChange={(v) => {
            setApartment(v)
            clearError('apartment')
          }}
          error={errors.apartment}
          hideRequirementHint
          labelClassName="whitespace-nowrap"
        />
        <Field
          label="קוד לבניין"
          placeholder="*147"
          value={buildingCode}
          onChange={setBuildingCode}
          hideRequirementHint
          labelClassName="whitespace-nowrap"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium leading-5 text-vantix-fg">הערות לשליח</label>
        <textarea
          value={notes}
          placeholder="לדוגמה: לחייג בהגעה"
          onChange={(e) => {
            setNotes(e.target.value)
            clearError('notes')
          }}
          rows={2}
          className={`w-full resize-none rounded-xl border bg-vantix-surface px-3 py-2.5 text-vantix-fg outline-none transition placeholder:text-vantix-fg-subtle focus:ring-2 focus:ring-vantix-cyan/20 ${
            errors.notes ? 'border-red-400' : 'border-vantix-cyan/25 focus:border-vantix-cyan/50'
          }`}
          aria-invalid={!!errors.notes}
        />
        {errors.notes && <p className="mt-1 text-sm text-red-500">{errors.notes}</p>}
      </div>
    </ProfileFormModal>
  )
}
