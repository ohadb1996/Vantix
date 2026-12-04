import { Link } from 'react-router-dom'
import { useDiscoveryData } from '../../modules/discovery/hooks/useDiscoveryData'
import { WalletBalanceBanner } from '../wallet/WalletBalanceBanner'
import { DeliveryLocationBanner } from '../location/DeliveryLocationBanner'
import { PartnersCarousel } from '../partners/PartnersCarousel'
import { useAuth } from '../../context/AuthContext'
import { useCustomerRestaurantCatalog } from '../../hooks/useCustomerRestaurantCatalog'
import { ROUTES } from '../../constants/app'
import { haptic } from '../../lib/native'

const filtersSkeleton = new Array(6).fill(null)

/** Home widgets reused on the unified `/` page: wallet, location, filters, partners carousel. */
export function HomeDiscoverSection() {
  const { data, isLoading } = useDiscoveryData()
  const filters = data?.filters ?? []
  const { user } = useAuth()
  const {
    savedAddresses,
    quoteLocationChoice,
    setQuoteLocationChoice,
    isResolvingQuoteLocation,
    quoteGeoUnavailable,
  } = useCustomerRestaurantCatalog(!!user)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-8">
      <WalletBalanceBanner />
      <DeliveryLocationBanner
        choice={quoteLocationChoice}
        onChoiceChange={setQuoteLocationChoice}
        savedAddresses={savedAddresses}
        isResolving={isResolvingQuoteLocation}
        geoUnavailable={quoteGeoUnavailable}
      />

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {filtersSkeleton.map((_, index) => (
            <span key={index} className="h-9 w-24 animate-pulse rounded-full bg-vantix-overlay/5" />
          ))}
        </div>
      ) : filters.length > 0 ? (
        <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
          {filters.map((filter) => (
            <Link
              key={filter.id}
              to={`${ROUTES.SEARCH}?f=${encodeURIComponent(filter.id)}`}
              onClick={() => void haptic.light()}
              className="rounded-full border border-vantix-cyan/20 bg-vantix-surface-raised px-4 py-2 text-xs font-semibold text-vantix-fg-muted transition hover:border-vantix-cyan/40 hover:text-vantix-fg"
            >
              {filter.label}
            </Link>
          ))}
        </div>
      ) : null}

      <PartnersCarousel />

      <div className="text-center sm:text-right">
        <Link to={ROUTES.RESTAURANTS} className="text-sm font-semibold text-vantix-cyan hover:underline">
          לכל המסעדות
        </Link>
      </div>
    </div>
  )
}
