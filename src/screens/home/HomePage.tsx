import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { BusinessPartnersCTA } from '../../components/partners/BusinessPartnersCTA'
import { SpotlightCta } from '../../components/partners/SpotlightCta'
import { PartnersCarousel } from '../../components/partners/PartnersCarousel'
import { HomeDiscoverSection } from '../../components/home/HomeDiscoverSection'
import { mockSpotlightCampaign } from '../../mocks/discovery'
import { ROUTES } from '../../constants/app'
import { LandingView, type LandingLinkComponent } from '../landing/LandingView'

const RouterLandingLink: LandingLinkComponent = ({ to, className, children }) => (
  <Link to={to} className={className}>
    {children}
  </Link>
)

/**
 * Unified app home at `/`: the SEO landing (hero, how-it-works, benefits, payments,
 * cashback, FAQ) plus in-app home widgets, inside AppLayout navigation.
 * Signed-in users are sent to restaurants, same as the previous /home guest-only page.
 * While auth is loading we still render the page to avoid a flash against the prerendered HTML.
 */
export const HomePage = () => {
  const { user } = useAuth()
  if (user) return <Navigate to={ROUTES.RESTAURANTS} replace />

  return (
    <LandingView
      embedded
      LinkComponent={RouterLandingLink}
      afterHero={<HomeDiscoverSection />}
      belowContent={
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-10 sm:px-8 sm:pb-14">
          <PartnersCarousel />
          <SpotlightCta campaign={mockSpotlightCampaign} />
          <BusinessPartnersCTA />
        </div>
      }
    />
  )
}
