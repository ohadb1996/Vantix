import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useAuthSheet } from '../../context/AuthSheetContext'
import { ROUTES } from '../../constants/app'
import { getCustomerCapabilities } from '../../utils/customerTier'

/**
 * מסכים ללקוח רשום בלבד (ארנק וכו').
 * אורח (לא מחובר או משתמש אנונימי) מופנה למסעדות ונפתחת כרטיסיית הרשמה שחוזרת לכאן.
 */
export function RegisteredGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { openAuthSheet } = useAuthSheet()
  const canViewWallet = getCustomerCapabilities(user).canViewWallet

  useEffect(() => {
    if (loading || canViewWallet) return
    openAuthSheet('register', location.pathname)
    navigate(ROUTES.RESTAURANTS, { replace: true })
  }, [loading, canViewWallet, location.pathname, openAuthSheet, navigate])

  if (loading) {
    return (
      <div className="flex min-h-[200px] items-center justify-center text-vantix-fg-muted">
        טוען...
      </div>
    )
  }
  if (!canViewWallet) return null
  return <>{children}</>
}
