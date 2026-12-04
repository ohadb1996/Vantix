import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/app'
import { LandingView, type LandingLinkComponent } from './LandingView'

/** ניווט פנימי ללא רענון עמוד — בדף הנחיתה הסטטי (prerender) אותם קישורים הם <a> רגילים. */
const RouterLandingLink: LandingLinkComponent = ({ to, className, children }) => (
  <Link to={to} className={className}>
    {children}
  </Link>
)

/**
 * "/" לאורחים באתר. משתמש מחובר ממשיך ישר לאפליקציה (מסעדות), כמו שהיה.
 * בזמן טעינת האימות מציגים את הדף (לא "טוען...") כדי שלא יהיה הבהוב מול ה-HTML הסטטי.
 */
export const LandingPage = () => {
  const { user } = useAuth()
  if (user) return <Navigate to={ROUTES.RESTAURANTS} replace />
  return <LandingView LinkComponent={RouterLandingLink} />
}
