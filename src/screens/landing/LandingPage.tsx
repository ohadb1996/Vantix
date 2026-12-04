import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/app'
import { MainNav } from '../../components/navigation/MainNav'
import { BusinessPartnersCTA } from '../../components/partners/BusinessPartnersCTA'
import { SpotlightCta } from '../../components/partners/SpotlightCta'
import { mockSpotlightCampaign } from '../../mocks/discovery'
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
 * הסרגל העליון הוא אותו MainNav של האפליקציה — לא סרגל מותאם של דף הנחיתה.
 * כרטיסי SMART HANDOFF הם אותם רכיבים כמו במסך הבית.
 */
export const LandingPage = () => {
  const { user } = useAuth()
  if (user) return <Navigate to={ROUTES.RESTAURANTS} replace />
  return (
    <LandingView
      LinkComponent={RouterLandingLink}
      header={
        <header className="sticky top-0 z-50 shrink-0 bg-transparent px-3 py-1.5 sm:px-6 sm:py-2 lg:px-10 lg:py-3">
          <MainNav />
        </header>
      }
      belowContent={
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-10 sm:px-8 sm:pb-14">
          <SpotlightCta campaign={mockSpotlightCampaign} />
          <BusinessPartnersCTA />
        </div>
      }
    />
  )
}
